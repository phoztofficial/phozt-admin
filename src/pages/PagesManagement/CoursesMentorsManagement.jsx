import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCourses,
  saveCourse,
  removeCourse,
} from "../../redux/courseSlice";
import {
  fetchMentors,
  saveMentor,
  removeMentor,
} from "../../redux/mentorSlice";
import Sidebar from "../../components/Sidebar";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Star,
} from "lucide-react";
import {
  apiUploadMentorAvatar,
} from "../../service/api";


const emptyCourse = {
  title: "",
  description: "",
  durationWeeks: 8,
  mode: "Online + Live",
  features: "",
  icon: "Camera",
  featured: true,
  order: 0,
  enquireLink: "",
  detailsLink: "",
  isActive: true,
};

const emptyMentor = {
  name: "",
  initials: "",
  avatarUrl: "",
  role: "",
  rating: 4.5,
  reviewCount: 0,
  isOnline: true,
  order: 0,
  isActive: true,
};

export default function CoursesMentorsManagement() {
  const dispatch = useDispatch();

  const { list: courses } = useSelector((state) => state.courses);
  const { list: mentors } = useSelector((state) => state.mentors);

  const [tab, setTab] = useState("courses");
  const [modal, setModal] = useState(null);

  useEffect(() => {
    dispatch(fetchCourses());
    dispatch(fetchMentors());
  }, [dispatch]);

  const openCourseModal = (data = emptyCourse) => {
    setModal({
      type: "course",
      data: {
        ...data,
        features: Array.isArray(data.features)
          ? data.features.join(", ")
          : data.features,
      },
    });
  };

  const openMentorModal = (data = emptyMentor) => {
    setModal({
      type: "mentor",
      data,
    });
  };

  const closeModal = () => setModal(null);
const handleAvatarUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    const res = await apiUploadMentorAvatar(file);

    console.log("UPLOAD RESPONSE", res);

    setModal((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        avatarUrl: res.data.url,
      },
    }));
  } catch (err) {
    console.error(err);
  }
};
  const handleSave = () => {
    if (modal.type === "course") {
      const payload = {
        ...modal.data,
        features: modal.data.features
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      dispatch(
        saveCourse({
          id: modal.data._id,
          payload,
        })
      );
    } else {
      dispatch(
        saveMentor({
          id: modal.data._id,
          payload: modal.data,
        })
      );
    }

    closeModal();
  };

  const handleDeleteCourse = (id) => {
    if (window.confirm("Delete this course?")) {
      dispatch(removeCourse(id));
    }
  };

  const handleDeleteMentor = (id) => {
    if (window.confirm("Delete this mentor?")) {
      dispatch(removeMentor(id));
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 ml-64 flex flex-col">

        {/* Header */}
        <div className="bg-white border-b border-black px-6 py-4 flex justify-between items-start flex-shrink-0">

          <div className="flex-1 flex flex-col gap-2">

            <div className="flex justify-between items-center mt-2">

              <div className="flex items-center border border-black px-2 w-[70%]">

                <Search
                  size={18}
                  className="text-black mr-2"
                />

                <input
                  type="text"
                  placeholder="Search anything here....."
                  className="py-2 text-sm w-full outline-none"
                />

              </div>

              <div className="flex items-center gap-3">

                <span className="font-medium">
                  Admin
                </span>

                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-white font-semibold">
                  A
                </div>

              </div>

            </div>

          </div>

        </div>

        {/* Page */}
        <div className="flex-1 overflow-auto p-6">

          <div className="bg-white border border-black shadow-sm p-6">

            <h1 className="text-2xl font-semibold mb-6">
              Courses & Mentors
            </h1>

            {/* Tabs */}

            <div className="flex gap-2 mb-6 border-b">

              {["courses", "mentors"].map((item) => (

                <button
                  key={item}
                  onClick={() => setTab(item)}
                  className={`px-4 py-2 font-medium capitalize ${
                    tab === item
                      ? "border-b-2 border-purple-600 text-purple-600"
                      : "text-gray-500"
                  }`}
                >
                  {item}
                </button>

              ))}

            </div>

            {/* Courses */}

            {tab === "courses" && (
              <>

                <div className="flex justify-between mb-6">

                  <div className="relative">

                    <Search
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2"
                    />

                    <input
                      type="text"
                      placeholder="Search Courses..."
                      className="w-[420px] border border-black pl-10 py-2 outline-none"
                    />

                  </div>

                  <button
                    onClick={() => openCourseModal()}
                    className="border border-black px-4 py-2 flex items-center gap-2 bg-white"
                  >
                    <Plus size={18} />
                    Add Course
                  </button>

                </div>

                <div className="overflow-x-auto border rounded-lg">

                  <table className="w-full min-w-[700px] text-sm">

                    <thead className="bg-gray-100">

                      <tr>

                        <th className="text-left p-3">
                          Title
                        </th>

                        <th className="text-left p-3">
                          Weeks
                        </th>

                        <th className="text-left p-3">
                          Mode
                        </th>

                        <th className="text-left p-3">
                          Featured
                        </th>

                        <th className="text-left p-3">
                          Order
                        </th>

                        <th className="text-left p-3">
                          Actions
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {courses.length === 0 ? (

                        <tr>

                          <td
                            colSpan={6}
                            className="text-center p-8 text-gray-400"
                          >
                            No courses found.
                          </td>

                        </tr>

                      ) : (

                        courses.map((course) => (

                          <tr
                            key={course._id}
                            className="border-t"
                          >

                            <td className="p-3 font-medium">
                              {course.title}
                            </td>

                            <td className="p-3">
                              {course.durationWeeks}
                            </td>

                            <td className="p-3">
                              {course.mode}
                            </td>

                            <td className="p-3">
                              {course.featured ? "Yes" : "No"}
                            </td>

                            <td className="p-3">
                              {course.order}
                            </td>

                            <td className="p-3 flex gap-3">

                              <button
                                onClick={() =>
                                  openCourseModal(course)
                                }
                              >
                                <Pencil
                                  size={16}
                                  className="hover:text-purple-600"
                                />
                              </button>

                              <button
                                onClick={() =>
                                  handleDeleteCourse(course._id)
                                }
                              >
                                <Trash2
                                  size={16}
                                  className="text-red-500 hover:text-red-700"
                                />
                              </button>

                            </td>

                          </tr>

                        ))

                      )}

                    </tbody>

                  </table>

                </div>

              </>
            )}

            {/* PART 2 STARTS FROM HERE */}
                        {/* Mentors */}

            {tab === "mentors" && (
              <>

                <div className="flex justify-between mb-6">

                  <div className="relative">

                    <Search
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2"
                    />

                    <input
                      type="text"
                      placeholder="Search Mentors..."
                      className="w-[420px] border border-black pl-10 py-2 outline-none"
                    />

                  </div>


                  <button
                    onClick={() => openMentorModal()}
                    className="border border-black px-4 py-2 flex items-center gap-2 bg-white"
                  >
                    <Plus size={18} />
                    Add Mentor
                  </button>

                </div>


                <div className="overflow-x-auto border rounded-lg">

                  <table className="w-full min-w-[800px] text-sm">

                    <thead className="bg-gray-100">

                      <tr>

                        <th className="text-left p-3">
                          Name
                        </th>

                        <th className="text-left p-3">
                          Role
                        </th>

                        <th className="text-left p-3">
                          Rating
                        </th>

                        <th className="text-left p-3">
                          Reviews
                        </th>

                        <th className="text-left p-3">
                          Online
                        </th>

                        <th className="text-left p-3">
                          Order
                        </th>

                        <th className="text-left p-3">
                          Actions
                        </th>

                      </tr>

                    </thead>


                    <tbody>

                      {mentors.length === 0 ? (

                        <tr>

                          <td
                            colSpan={7}
                            className="text-center p-8 text-gray-400"
                          >
                            No mentors found.
                          </td>

                        </tr>

                      ) : (

                        mentors.map((mentor) => (

                          <tr
                            key={mentor._id}
                            className="border-t"
                          >

                            <td className="p-3 flex items-center gap-3">

                              {mentor.avatarUrl ? (

                                <img
                                  src={mentor.avatarUrl}
                                  alt={mentor.name}
                                  className="w-10 h-10 rounded-full object-cover"
                                />

                              ) : (

                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-semibold">
                                  {mentor.initials}
                                </div>

                              )}


                              <span className="font-medium">
                                {mentor.name}
                              </span>

                            </td>


                            <td className="p-3">
                              {mentor.role}
                            </td>


                           <td className="p-3 flex items-center gap-1">
  <Star size={14} fill="currentColor" />
  {mentor.rating}
</td>


                            <td className="p-3">
                              {mentor.reviewCount}
                            </td>


                            <td className="p-3">

                              {mentor.isOnline
                                ? "Yes"
                                : "No"}

                            </td>


                            <td className="p-3">
                              {mentor.order}
                            </td>


                            <td className="p-3 flex gap-3">

                              <button
                                onClick={() =>
                                  openMentorModal(mentor)
                                }
                              >

                                <Pencil
                                  size={16}
                                  className="hover:text-purple-600"
                                />

                              </button>


                              <button
                                onClick={() =>
                                  handleDeleteMentor(mentor._id)
                                }
                              >

                                <Trash2
                                  size={16}
                                  className="text-red-500 hover:text-red-700"
                                />

                              </button>

                            </td>


                          </tr>

                        ))

                      )}

                    </tbody>

                  </table>

                </div>

              </>
            )}


          </div>

        </div>


      </div>



      {/* Modal */}

      {modal && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

          <div className="bg-white w-[600px] max-h-[90vh] overflow-auto border border-black p-6">


            <div className="flex justify-between items-center mb-6">

              <h2 className="text-xl font-semibold">

                {modal.data._id
                  ? "Edit"
                  : "Add"}

                {" "}

                {modal.type === "course"
                  ? "Course"
                  : "Mentor"}

              </h2>


              <button
                onClick={closeModal}
              >

                <X size={22} />

              </button>

            </div>



            {modal.type === "course" ? (

              <div className="space-y-4">


                <input
                  placeholder="Course Title"
                  value={modal.data.title}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        title: e.target.value,
                      },
                    })
                  }
                  className="w-full border p-2"
                />


                <textarea
                  placeholder="Description"
                  value={modal.data.description}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        description: e.target.value,
                      },
                    })
                  }
                  className="w-full border p-2"
                />


                <input
                  type="number"
                  placeholder="Duration Weeks"
                  value={modal.data.durationWeeks}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        durationWeeks: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full border p-2"
                />


                <input
                  placeholder="Mode"
                  value={modal.data.mode}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        mode: e.target.value,
                      },
                    })
                  }
                  className="w-full border p-2"
                />


                <input
                  placeholder="Features separated by comma"
                  value={modal.data.features}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        features: e.target.value,
                      },
                    })
                  }
                  className="w-full border p-2"
                />


                <input
                  placeholder="Icon"
                  value={modal.data.icon}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        icon: e.target.value,
                      },
                    })
                  }
                  className="w-full border p-2"
                />

              </div>

            ) : (

              <div className="space-y-4">


                <input
                  placeholder="Mentor Name"
                  value={modal.data.name}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        name: e.target.value,
                      },
                    })
                  }
                  className="w-full border p-2"
                />


                <input
                  placeholder="Initials"
                  value={modal.data.initials}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        initials: e.target.value,
                      },
                    })
                  }
                  className="w-full border p-2"
                />


             <div className="space-y-2">
  <label className="block text-sm font-medium">Avatar</label>

  <input
    type="file"
    accept="image/*"
    onChange={handleAvatarUpload}
    className="w-full border p-2"
  />

  {modal.data.avatarUrl && (
    <img
      src={modal.data.avatarUrl}
      alt="Avatar Preview"
      className="h-20 w-20 rounded-full object-cover border"
    />
  )}
</div>


                <input
                  placeholder="Role"
                  value={modal.data.role}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        role: e.target.value,
                      },
                    })
                  }
                  className="w-full border p-2"
                />


                <input
                  type="number"
                  placeholder="Rating"
                  value={modal.data.rating}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        rating: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full border p-2"
                />


                <input
                  type="number"
                  placeholder="Review Count"
                  value={modal.data.reviewCount}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        reviewCount: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full border p-2"
                />


              </div>

            )}



            <div className="flex justify-end gap-3 mt-8">


              <button
                onClick={closeModal}
                className="border px-4 py-2"
              >
                Cancel
              </button>


              <button
                onClick={handleSave}
                className="bg-purple-600 text-white px-5 py-2"
              >
                Save
              </button>


            </div>


          </div>

        </div>

      )}

    </div>
  );
}