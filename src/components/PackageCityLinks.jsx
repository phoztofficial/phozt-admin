// [ADMIN FRONTEND] components/PackageCityLinks.jsx
//
// Drop this inside the Event Packages tab, once per package being
// edited. It manages ONLY the `cityLinks` array on that package —
// wire `onChange` into whatever state holds the parent package object
// (e.g. setPackages(prev => prev.map(p => p.id === pkg.id ? { ...p, cityLinks } : p))).
//
// Expects two endpoints to exist:
//   GET /api/cities                 -> [{ _id, cityName }, ...]
//   GET /api/admin/subservices      -> [{ _id, title, basicInfo: { slugUrl } }, ...]
// (see subServiceController addition below if the second doesn't exist yet)

import { useEffect, useState } from "react";
import axios from "axios";

export default function PackageCityLinks({ cityLinks = [], onChange }) {
  const [cities, setCities] = useState([]);
  const [subservices, setSubservices] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedSubservice, setSelectedSubservice] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get("/api/cities"),
      axios.get("/api/admin/subservices"),
    ])
      .then(([citiesRes, subservicesRes]) => {
        setCities(citiesRes.data?.data || citiesRes.data || []);
        setSubservices(subservicesRes.data?.data || subservicesRes.data || []);
      })
      .catch((err) => console.error("Failed to load cities/subservices", err))
      .finally(() => setLoading(false));
  }, []);

  const cityName = (cityId) =>
    cities.find((c) => c._id === cityId)?.cityName || "Unknown city";

  const subserviceLabel = (slugUrl) => {
    const match = subservices.find((s) => s.basicInfo?.slugUrl === slugUrl);
    return match ? `${match.title} (${slugUrl})` : slugUrl;
  };

  const handleAddLink = () => {
    if (!selectedCity || !selectedSubservice) return;

    const alreadyLinked = cityLinks.some((link) => link.city === selectedCity);
    if (alreadyLinked) {
      alert("This city already has a link for this package. Remove it first to change it.");
      return;
    }

    const subservice = subservices.find((s) => s._id === selectedSubservice);
    if (!subservice?.basicInfo?.slugUrl) {
      alert("Selected subservice has no published slug URL yet.");
      return;
    }

    const updated = [
      ...cityLinks,
      { city: selectedCity, slugUrl: subservice.basicInfo.slugUrl },
    ];

    onChange(updated);
    setSelectedCity("");
    setSelectedSubservice("");
  };

  const handleRemoveLink = (cityId) => {
    onChange(cityLinks.filter((link) => link.city !== cityId));
  };

  if (loading) return <p style={{ fontSize: 13, color: "#888" }}>Loading cities…</p>;

  return (
    <div style={{ border: "1px solid #e2e2e2", borderRadius: 8, padding: 12, marginTop: 8 }}>
      <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>
        City-specific Explore Packages links
      </p>

      {cityLinks.length === 0 && (
        <p style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>
          No city overrides set — this package will use its default (fallback) link for every city.
        </p>
      )}

      {cityLinks.map((link) => (
        <div
          key={link.city}
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0" }}
        >
          <span style={{ fontSize: 13 }}>
            <strong>{cityName(link.city)}</strong> → {subserviceLabel(link.slugUrl)}
          </span>
          <button
            type="button"
            onClick={() => handleRemoveLink(link.city)}
            style={{ fontSize: 12, color: "#c0392b", background: "none", border: "none", cursor: "pointer" }}
          >
            Remove
          </button>
        </div>
      ))}

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          style={{ flex: 1, fontSize: 13 }}
        >
          <option value="">Select City</option>
          {cities.map((c) => (
            <option key={c._id} value={c._id}>
              {c.cityName}
            </option>
          ))}
        </select>

        <select
          value={selectedSubservice}
          onChange={(e) => setSelectedSubservice(e.target.value)}
          style={{ flex: 2, fontSize: 13 }}
        >
          <option value="">Select Subservice Page</option>
          {subservices.map((s) => (
            <option key={s._id} value={s._id}>
              {s.title} {s.basicInfo?.slugUrl ? `(${s.basicInfo.slugUrl})` : "(unpublished)"}
            </option>
          ))}
        </select>

        <button type="button" onClick={handleAddLink} style={{ fontSize: 13 }}>
          Add Link
        </button>
      </div>
    </div>
  );
}