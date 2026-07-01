import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import BASE_URL from "./api";
import Login from "./Login";

function App() {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newColor, setNewColor] = useState("");
  const [file, setFile] = useState(null);
  const [editId, setEditId] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const headers = {
    Authorization: token ? "Bearer " + token : ""
  };

  // ✅ Fetch Notes with debug logs
  const fetchNotes = async (keyword = "") => {
    if (!user || !token) return;

    const url = keyword
      ? `${BASE_URL}/api/notes/search/${user.id}?keyword=${keyword}`
      : `${BASE_URL}/api/notes/user/${user.id}`;

    console.log("Fetching URL:", url); // <-- check karo URL sahi ban raha hai ya nahi

    try {
      const res = await fetch(url, { headers });
      if (res.status === 401) {
        alert("Session expired. Please login again.");
        handleLogout();
        return;
      }
      const data = await res.json();
      console.log("Fetched Notes:", data); // <-- backend se aa rahi notes dekhne ke liye
      setNotes(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [user, token]);

  useEffect(() => {
    fetchNotes(searchKeyword);
  }, [searchKeyword]);

  // ADD / UPDATE NOTE
  const handleAddOrUpdate = async () => {
    if (!newNote.trim() && !newTitle.trim()) {
      alert("Note ya Title likho ❌");
      return;
    }

    const formData = new FormData();
    formData.append("title", newTitle);
    formData.append("content", newNote);
    formData.append("category", newCategory);
    formData.append("color", newColor);
    if(file) formData.append("file", file);

    try {
      await fetch(`${BASE_URL}/api/notes/upload/${user.id}`, {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: formData
      });
      fetchNotes(searchKeyword);
      resetFields();
    } catch (err) {
      console.error(err);
    }
  };

  // DELETE NOTE
  const handleDelete = async (id) => {
    try {
      await fetch(`${BASE_URL}/api/notes/${id}`, { method: "DELETE", headers });
      fetchNotes(searchKeyword);
    } catch (err) {
      console.error(err);
    }
  };

  // EDIT NOTE
  const handleEdit = (note) => {
    setEditId(note.id);
    setNewTitle(note.title || "");
    setNewNote(note.content || "");
    setNewCategory(note.category || "");
    setNewColor(note.color || "");
  };

  // PIN NOTE
  const handleTogglePin = async (id) => {
    try {
      await fetch(`${BASE_URL}/api/notes/pin/${id}`, { method: "PUT", headers });
      fetchNotes(searchKeyword);
    } catch (err) {
      console.error(err);
    }
  };

  // DOWNLOAD PDF
  const handleDownloadPDF = (note) => {
    const doc = new jsPDF();
    doc.text(note.title || "No Title", 10, 10);
    doc.text(note.content || "", 10, 20);
    doc.save("note.pdf");
  };

  // RESET FORM
  const resetFields = () => {
    setEditId(null);
    setNewNote("");
    setNewTitle("");
    setNewCategory("");
    setNewColor("");
    setFile(null);
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.reload();
  };

  if (!user || !token) return <Login setShowRegister={() => {}} />;

  const sortedNotes = [...notes].sort((a, b) => (b.pinned === true) - (a.pinned === true));

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* NAVBAR */}
      <div className="flex justify-between items-center bg-white p-4 rounded shadow mb-6">
        <h1 className="text-2xl font-bold">📝 My Notes</h1>
        <button
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          onClick={handleLogout}
        >Logout</button>
      </div>

      {/* SEARCH INPUT */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search notes..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          className="w-full p-2 border rounded"
        />
      </div>

      {/* ADD NOTE */}
      <div className="bg-white p-6 rounded shadow mb-6 flex flex-col gap-3">
        <input className="border p-2 rounded" placeholder="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
        <input className="border p-2 rounded" placeholder="Category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
        <input className="border p-2 rounded" placeholder="Color (ex: #fef3c7)" value={newColor} onChange={(e) => setNewColor(e.target.value)} />
        <textarea className="border p-2 rounded" placeholder="Write note..." value={newNote} onChange={(e) => setNewNote(e.target.value)} />
        <input type="file" className="border p-2 rounded" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files[0])} />
        <button className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600" onClick={handleAddOrUpdate}>Add Note</button>
      </div>

      {/* NOTES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedNotes.map(note => (
          <div key={note.id} className="p-4 rounded shadow flex flex-col justify-between" style={{ background: note.color || "#ffffff" }}>
            <div>
              <h3 className="text-lg font-bold">{note.title}</h3>
              <p className="mt-2">{note.content}</p>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="bg-yellow-400 px-2 py-1 rounded" onClick={() => handleEdit(note)}>✏️</button>
              <button className="bg-red-400 px-2 py-1 rounded" onClick={() => handleDelete(note.id)}>🗑️</button>
              <button className="bg-green-400 px-2 py-1 rounded" onClick={() => handleTogglePin(note.id)}>📌</button>
              <button className="bg-blue-400 px-2 py-1 rounded" onClick={() => handleDownloadPDF(note)}>📄</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
