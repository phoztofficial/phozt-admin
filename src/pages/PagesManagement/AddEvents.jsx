// components/AddEvent/AddEvent.jsx
import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import { apiGetAllEvents, apiCreateEvent, apiDeleteEvent } from "../../service/api";

const AddEvent = () => {
  const [events, setEvents] = useState([]);
  const [name, setName] = useState("");

  useEffect(() => {
    apiGetAllEvents().then(res => setEvents(res.data.data || []));
  }, []);

  const addEvent = async () => {
    if (!name.trim()) return;
    const res = await apiCreateEvent({ name });
    setEvents([res.data.data, ...events]);
    setName("");
  };

  const deleteEvent = async (id) => {
    if (!confirm("Delete?")) return;
    await apiDeleteEvent(id);
    setEvents(events.filter(e => e._id !== id));
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="min-w-0 md:ml-64 max-md:pt-16 p-6 w-full">
        <h1 className="text-2xl mb-4">Events</h1>
        
        <div className="flex gap-2 mb-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border p-2 flex-1"
            placeholder="Event name"
          />
          <button onClick={addEvent} className="bg-black text-white px-4">
            Add
          </button>
        </div>

        {events.map(event => (
          <div key={event._id} className="border p-3 mb-2 flex flex-wrap gap-2 justify-between">
            <span>{event.name}</span>
            <button 
              onClick={() => deleteEvent(event._id)}
              className="text-red-500"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AddEvent;