import {
  MapContainer,
  TileLayer,
  Circle,
  Popup,
  Marker,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Link } from "react-router-dom";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});




const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

export const MapView = () => {
  const defaultPosition = [19.076, 72.8777];
  const [issue, setIssue] = useState([]);
  const [mapCenter, setMapCenter] = useState(null);
  const [editingIssue, setEditingIssue] = useState(null);
  const [selectedPos, setselectedPos] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("pothole");
  const [image, setImage] = useState(null);
  const [submiting, setSubmiting] = useState(false);
  const [severity, setSeverity] = useState("medium");

  const { user } = useAuth();

  const fetchissue = async () => {
    const res = await api.get("/iss");
    setIssue(res.data);
  };

  useEffect(() => {
    fetchissue();
  }, []);

  const activeIssue = issue.filter(
    (iss) => !["resolved", "closed", "rejected"].includes(iss.status),
  );

  const handleCorroborate = async (issueId) => {
    try {
      const corroborate = await api.post("/corr/corroborate", {
        issue_id: issueId,
      });
      fetchissue();
    } catch (err) {
      alert(err.response?.data?.msg || "Already corroborated");
    }
  };
  const handleCheckMylocation = async (pos) => {
    if (!navigator.geolocation) {
      alert("your browser doesnt support geolocation");
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        const res = await api.get(`/iss/nearby?lat=${lat}&lng=${lng}`);
        if (res.data.Iss.length > 0) {
          alert(
            "An active issue is already reported within 50m of you! Click its marker to confirm it.",
          );
          return;
        }

        setselectedPos({ lat, lng });
      },
      (err) => console.log(err),
    );
    return;
  };

  const handleReportSubmit = async (e) => {
    try {
      e.preventDefault();
      setSubmiting(true);
      const formdata = new FormData();
      formdata.append("title", title);
      formdata.append("description", description);
      formdata.append("severity_reported", severity);
      formdata.append("type", type);
      formdata.append(
        "location",
        JSON.stringify({
          type: "Point",
          coordinates: [selectedPos.lng, selectedPos.lat],
        }),
      );

      if (image) {
        formdata.append("image", image);
      }

      const res = await api.post("/iss/post", formdata);
      setMapCenter([selectedPos.lat, selectedPos.lng]);
      setImage(null);
      setDescription("");
      setTitle("");
      setselectedPos(null);
      setSubmiting(false);
      fetchissue();
    } catch (err) {
      alert(err.response?.data?.msg || "failed to submit issue");
    } finally {
      setSubmiting(false);
    }
  };
  const startEdit = async (iss) => {
    setEditingIssue(iss);
    setTitle(iss.title);
    setDescription(iss.description);
    setType(iss.type);
  };

  const handleEditSubmit = async (e) => {
    try {
      e.preventDefault();

      const res = await api.put(`/iss/${editingIssue._id}/edit`, {
        title,
        description,
        type,
      });
      setDescription("");
      setTitle("");
      setType("pothole");
      fetchissue();
    } catch (err) {
      alert(err.response?.data?.msg || "failed to edit issue");
    } finally {
      setEditingIssue(null);
    }
  };

  const handleDelete = async (issueId) => {
    if (!window.confirm("Delete this Issue?")) return;
    try {
      await api.delete(`/iss/${issueId}`);
      fetchissue();
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to delete");
    }
  };

  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 60px)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <MapContainer
        center={defaultPosition}
        zoom={13}
        style={{ width: "100%", height: "100%" }}
      >
        <RecenterMap center={mapCenter} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {activeIssue.map((iss) => {
          const pos = [
            iss.location.coordinates[1],
            iss.location.coordinates[0],
          ];

          return (
            <div key={iss._id}>
              <Circle
                center={pos}
                radius={50}
                pathOptions={{
                  color: "red",
                  fillColor: "red",
                  fillOpacity: 0.2,
                }}
              />

              <Marker position={pos}>
                <Popup>
                  {iss.image_url && (
                    <img
                      src={
                        iss.image_url.startsWith("http")
                          ? iss.image_url
                          : `http://localhost:5005${iss.image_url}`
                      }
                      alt={iss.title}
                      style={{
                        width: "100%",
                        maxHeight: "150px",
                        objectFit: "cover",
                        borderRadius: "4px",
                        marginTop: "6px",
                      }}
                    ></img>
                  )}

                  <strong>{iss.title}</strong>
                  <p>{iss.description}</p>
                  <p>Status:{iss.status}</p>
                  <p>
                    corroboration:
                    {iss.corroboration_count}
                  </p>
                  <button
                    onClick={() => {
                      handleCorroborate(iss._id);
                    }}
                  >
                    Corroborate on existing issue(+1)
                  </button>
                  {user &&
                    iss.submitter_id === user.id &&
                    iss.status === "submitted" && (
                      <div>
                        <button onClick={() => startEdit(iss)}>Edit</button>
                        <button onClick={() => handleDelete(iss._id)}>
                          Delete
                        </button>
                      </div>
                    )}

                  <Link to={`/issues/${iss._id}`}>View Details</Link>
                </Popup>
              </Marker>
            </div>
          );
        })}
      </MapContainer>

      {!selectedPos && (
        <button
          style={{
            position: "absolute",
            bottom: 24,
            right: 20,
            background: "#2563eb",
            zIndex: 900,
            color: "white",
            padding: "12px 20px",
            border: "none",
            borderRadius: "999px",
            fontWeight: "600",
            boxShadow: "0 4px 14px rgba(37, 99, 235, 0.4)",
            cursor: "pointer",
          }}
          onClick={handleCheckMylocation}
        >
          + Report Issue at My Location
        </button>
      )}

      {selectedPos && (
        <form
          onSubmit={handleReportSubmit}
          style={{
            display: "flex",
            position: "absolute",
            top: 20,
            right: 20,
            zIndex: 1000,
            background: "white",
            padding: "16px",
            borderRadius: "8px",
            flexDirection: "column",
            gap: "10px",
            width: "280px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
        >
          <h3>Report Issue</h3>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            style={{
              padding: "8px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          />

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a Description"
            style={{
              padding: "8px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          ></textarea>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={{
              padding: "8px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          >
            <option value="pothole">Pothole</option>
            <option value="streetlight">Streetlight</option>
            <option value="water_leak">Water Leak</option>
            <option value="garbage">Garbage</option>
          </select>
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />

          <button
            type="submit"
            disabled={submiting}
            style={{ padding: "8px", cursor: "pointer" }}
          >
            {submiting ? "Submiting..." : "Submit Issue"}
          </button>

          <button type="button" onClick={() => setselectedPos(null)}>
            Cancel
          </button>
        </form>
      )}

      {editingIssue && (
        <form
          onSubmit={handleEditSubmit}
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            zIndex: 1000,
            background: "white",
            padding: "16px",
            borderRadius: "8px",
          }}
        >
          <h3>Edit Issue</h3>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
            }}
            placeholder="Title"
          ></input>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="pothole">Pothole</option>
            <option value="streetlight">Streetlight</option>
            <option value="water_leak">Water Leak</option>
            <option value="garbage">Garbage</option>
          </select>
          <button type="submit">Save Changes</button>
          <button type="button" onClick={() => setEditingIssue(null)}>
            Cancel
          </button>
        </form>
      )}
    </div>
  );
};

export default MapView;
