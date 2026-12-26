import { resolveImageUrl } from "../../utils/imageUrl";
// [ADMIN] /Users/personal/Desktop/Phozt-admin/phozt-admin/src/pages/PagesManagement/ServicePageManagement.jsx

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchServicePages,
  fetchServicePageById,
  saveServicePage,
  deleteServicePage,
  setActiveServicePage,
  clearActiveServicePage,
  updateActiveField,
} from "../../redux/slices/servicePageSlice";

const emptyServicePage = () => ({
  basicInfo: {
    pageTitle: "",
    slugUrl: "",
    h1Description: "",
    status: "Published",
    location: "",
    bannerImage: "",
  },
  packageSectionTitle: "",
  packageSectionDescription: "",
  packages: [],
  faqs: [],
  seo: { metaTitle: "", metaDescription: "", focusedKeyword: "", ogImage: "", seoContentHtml: "" },
});

export default function ServicePageManagement() {
  const dispatch = useDispatch();
  const { list, active, loading, saving } = useSelector((s) => s.servicePage);
  const [isNew, setIsNew] = useState(false);
  const [bannerImageFile, setBannerImageFile] = useState(null);

  useEffect(() => {
    dispatch(fetchServicePages());
  }, [dispatch]);

  const openExisting = (id) => {
    setIsNew(false);
    setBannerImageFile(null);
    dispatch(fetchServicePageById(id));
  };

  const openNew = () => {
    setIsNew(true);
    setBannerImageFile(null);
    dispatch(setActiveServicePage(emptyServicePage()));
  };

  const setField = (path, value) => dispatch(updateActiveField({ path, value }));

  const handleSave = () => {
    if (!active?.basicInfo?.pageTitle) return alert("Page Title is required");
    if (!active?.basicInfo?.slugUrl) return alert("Slug URL is required (e.g. event-management)");
    dispatch(
      saveServicePage({
        id: active._id,
        payload: active,
        isNew,
        bannerImageFile,
      })
    );
  };

  const handleDelete = (id) => {
    if (confirm("Delete this service page?")) dispatch(deleteServicePage(id));
  };

  // --- repeatable list helpers -------------------------------------------
  const addItem = (key, template) =>
    setField([key], [...(active[key] || []), template]);

  const updateItem = (key, idx, field, value) => {
    const arr = [...active[key]];
    arr[idx] = { ...arr[idx], [field]: value };
    setField([key], arr);
  };

  const removeItem = (key, idx) => {
    const arr = [...active[key]];
    arr.splice(idx, 1);
    setField([key], arr);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4 lg:p-6">
      {/* ---------- Left: list of service pages ---------- */}
      <div className="w-full lg:w-72 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-lg">Service Pages</h2>
          <button
            onClick={openNew}
            className="text-sm px-3 py-1.5 rounded-md bg-black text-white hover:bg-gray-800"
          >
            + New
          </button>
        </div>

        {loading && <p className="text-sm text-gray-500">Loading...</p>}

        <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
          {list.map((sp) => (
            <div
              key={sp._id}
              className={`shrink-0 lg:shrink border rounded-lg p-3 cursor-pointer min-w-[180px] lg:min-w-0 ${
                active?._id === sp._id ? "border-black bg-gray-50" : "border-gray-200"
              }`}
              onClick={() => openExisting(sp._id)}
            >
              <p className="font-medium text-sm">
                {sp.basicInfo?.pageTitle || sp.basicInfo?.slugUrl}
              </p>
              <p className="text-xs text-gray-500">/{sp.basicInfo?.slugUrl}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(sp._id);
                }}
                className="text-xs text-red-500 mt-1"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Right: editor form ---------- */}
      <div className="flex-1 min-w-0">
        {!active ? (
          <p className="text-gray-500">Select a service page to edit, or create a new one.</p>
        ) : (
          <div className="space-y-8">
            {/* Basic info */}
            <Section title="Basic Info">
              <Grid>
                <Field
                  label="Page Title"
                  value={active.basicInfo.pageTitle}
                  onChange={(v) => setField(["basicInfo", "pageTitle"], v)}
                />
                <Field
                  label="Slug URL (e.g. event-management)"
                  value={active.basicInfo.slugUrl}
                  disabled={!isNew}
                  onChange={(v) =>
                    setField(
                      ["basicInfo", "slugUrl"],
                      v.trim().toLowerCase().replace(/\s+/g, "-")
                    )
                  }
                />
              </Grid>
              <TextArea
                label="H1 / Intro Description"
                value={active.basicInfo.h1Description}
                onChange={(v) => setField(["basicInfo", "h1Description"], v)}
              />

              <div>
                <label className="block text-sm mb-1">
                  <span className="text-gray-600">Banner Image</span>
                </label>
                {active.basicInfo.bannerImage && (
                  <img
                    src={resolveImageUrl(active.basicInfo.bannerImage)}
                    alt="Current banner"
                    className="w-full max-w-xs h-32 object-cover rounded-md border border-gray-200 mb-2"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setBannerImageFile(e.target.files[0] || null)}
                  className="text-sm"
                />
              </div>
            </Section>

{/* Packages */}
<Section
  title="Package Cards"
  onAdd={() =>
    addItem("packages", {
      category: "",
      icon: "",
      title: "",
      description: "",
      eventsCount: "",
      durationRange: "",
      startingPrice: "",
      includedServices: [],
      rating: 0,
      reviewCount: 0,
    })
  }
>
  {/* Section Header Controls */}
  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 space-y-3">
    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
      Section Header Controls
    </h4>
    <Field
      label="Package Section Title"
      value={active.packageSectionTitle}
      onChange={(v) => setField(["packageSectionTitle"], v)}
    />
    <TextArea
      label="Package Section Description"
      value={active.packageSectionDescription}
      onChange={(v) => setField(["packageSectionDescription"], v)}
    />
  </div>

  {/* Existing Package Cards Loop */}
  {active.packages.map((p, i) => (
    <RepeatRow key={i} onRemove={() => removeItem("packages", i)}>
      <Grid>
        <Field label="Category tag (e.g. CORPORATE)" value={p.category} onChange={(v) => updateItem("packages", i, "category", v)} />
        <Field label="Icon (image URL)" value={p.icon} onChange={(v) => updateItem("packages", i, "icon", v)} />
        <Field label="Title" value={p.title} onChange={(v) => updateItem("packages", i, "title", v)} />
        <Field label="Events Count (e.g. 195+ Events)" value={p.eventsCount} onChange={(v) => updateItem("packages", i, "eventsCount", v)} />
        <Field label="Duration Range (e.g. 30-90 Days)" value={p.durationRange} onChange={(v) => updateItem("packages", i, "durationRange", v)} />
        <Field label="Starting Price (e.g. From 2.5L)" value={p.startingPrice} onChange={(v) => updateItem("packages", i, "startingPrice", v)} />
        <Field label="Rating" type="number" value={p.rating} onChange={(v) => updateItem("packages", i, "rating", Number(v))} />
        <Field label="Review Count" type="number" value={p.reviewCount} onChange={(v) => updateItem("packages", i, "reviewCount", Number(v))} />
        <Field
          label="Included Services (comma separated)"
          value={(p.includedServices || []).join(", ")}
          onChange={(v) =>
            updateItem("packages", i, "includedServices", v.split(",").map((s) => s.trim()).filter(Boolean))
          }
        />
      </Grid>
      {p.icon && (
        <img
          src={resolveImageUrl(p.icon)}
          alt="Icon preview"
          className="w-10 h-10 object-contain border border-gray-200 rounded p-1"
        />
      )}
      <TextArea label="Description" value={p.description} onChange={(v) => updateItem("packages", i, "description", v)} />
    </RepeatRow>
  ))}
</Section>
            {/* FAQs */}
            <Section title="FAQs" onAdd={() => addItem("faqs", { question: "", answer: "" })}>
              {active.faqs.map((f, i) => (
                <RepeatRow key={i} onRemove={() => removeItem("faqs", i)}>
                  <Field label="Question" value={f.question} onChange={(v) => updateItem("faqs", i, "question", v)} />
                  <TextArea label="Answer" value={f.answer} onChange={(v) => updateItem("faqs", i, "answer", v)} />
                </RepeatRow>
              ))}
            </Section>

            {/* SEO */}
            <Section title="SEO">
              <Grid>
                <Field label="Meta Title" value={active.seo.metaTitle} onChange={(v) => setField(["seo", "metaTitle"], v)} />
                <Field label="Focused Keyword" value={active.seo.focusedKeyword} onChange={(v) => setField(["seo", "focusedKeyword"], v)} />
                <Field label="OG Image URL" value={active.seo.ogImage} onChange={(v) => setField(["seo", "ogImage"], v)} />
              </Grid>
              <TextArea
                label="Meta Description"
                value={active.seo.metaDescription}
                onChange={(v) => setField(["seo", "metaDescription"], v)}
              />
              <TextArea
                label="SEO Content (bottom-of-page block, HTML allowed)"
                rows={6}
                value={active.seo.seoContentHtml}
                onChange={(v) => setField(["seo", "seoContentHtml"], v)}
              />
            </Section>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 sticky bottom-0 bg-white pt-4 border-t">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2 rounded-md bg-black text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving ? "Saving..." : isNew ? "Create Service Page" : "Save Changes"}
              </button>
              <button
                onClick={() => dispatch(clearActiveServicePage())}
                className="px-5 py-2 rounded-md border border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Small presentational helpers — keep the form responsive at all widths
// ---------------------------------------------------------------------------

function Section({ title, onAdd, children }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">{title}</h3>
        {onAdd && (
          <button onClick={onAdd} className="text-sm text-blue-600 hover:underline">
            + Add
          </button>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Grid({ cols = 2, children }) {
  const colClass = cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return <div className={`grid grid-cols-1 ${colClass} gap-3`}>{children}</div>;
}

function Field({ label, value, onChange, type = "text", disabled = false }) {
  return (
    <label className="block text-sm">
      <span className="text-gray-600">{label}</span>
      <input
        type={type}
        value={value ?? ""}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm disabled:bg-gray-100"
      />
    </label>
  );
}

function TextArea({ label, value, onChange, rows = 3 }) {
  return (
    <label className="block text-sm">
      <span className="text-gray-600">{label}</span>
      <textarea
        value={value ?? ""}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
      />
    </label>
  );
}

function RepeatRow({ children, onRemove }) {
  return (
    <div className="border border-gray-100 rounded-md p-3 relative bg-gray-50/50">
      <button
        onClick={onRemove}
        className="absolute top-2 right-2 text-xs text-red-500 hover:underline"
      >
        Remove
      </button>
      <div className="pr-16 space-y-3">{children}</div>
    </div>
  );
}