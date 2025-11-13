import { useState, useEffect } from "react";
import "./addBookModal.css";

const API_URL = import.meta.env.VITE_API_URL;

const EditBookModal = ({ libro, onClose, onBookUpdated, token }) => {
  const [genresList, setGenresList] = useState([]);
  const [countriesList, setCountriesList] = useState([]);

  const [formData, setFormData] = useState({
    titulo: libro.titulo || "",
    autor: libro.autor || "",
    genero: libro.genero || "",
    pais: libro.pais || "",
    fechaLectura: libro.fechaLectura ? libro.fechaLectura.split("T")[0] : "",
    paginas: libro.paginas ?? libro.pages ?? "",
    diasLeidos: libro.diasLeidos ?? libro.diasLeidos ?? "",
  });

  useEffect(() => {
    const fetchLists = async () => {
      try {
        const res = await fetch(`${API_URL}/catalogs`, {
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        if (Array.isArray(data.genres)) setGenresList(data.genres);
        if (Array.isArray(data.countries)) setCountriesList(data.countries);
      } catch (err) {
        console.warn("EditBookModal: no se pudieron obtener catalogs", err);
      }
    };

    fetchLists();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const bookId = libro._id ?? libro.id;
      const authToken = token ?? localStorage.getItem("token");

      const payload = {
        ...formData,
        paginas: formData.paginas !== "" ? parseInt(formData.paginas, 10) : undefined,
        diasLeidos: formData.diasLeidos !== "" ? parseInt(formData.diasLeidos, 10) : undefined,
      };

      const res = await fetch(`${API_URL}/v1/books/${bookId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authToken,
        },
        body: JSON.stringify(payload),
      });

      const text = await res.text().catch(() => "");
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text };
      }

      console.log("EditBookModal: PUT", { url: `${API_URL}/v1/books/${bookId}`, status: res.status, body: data, payload });

      if (!res.ok) {
        throw new Error(data.message || `Error al actualizar libro (status ${res.status})`);
      }

      // Construir un objeto libro normalizado para actualizar la UI localmente
      const updatedBook = {
        ...libro,
        ...payload,
        ...data,
        id: data.id ?? data._id ?? libro.id ?? libro._id,
      };

      onBookUpdated(updatedBook);
      onClose();
    } catch (err) {
      console.error("Error actualizando libro:", err);
      alert(err.message || "Error desconocido al actualizar libro");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>&times;</button>
        <h2>Editar libro</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="titulo">Título</label>
            <input id="titulo" name="titulo" value={formData.titulo} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="autor">Autor</label>
            <input id="autor" name="autor" value={formData.autor} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="fechaLectura">Fecha de lectura</label>
            <input id="fechaLectura" type="date" name="fechaLectura" value={formData.fechaLectura} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="genero">Género</label>
            <select id="genero" name="genero" value={formData.genero} onChange={handleChange}>
              <option value="">-- Seleccionar género --</option>
              {genresList.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="pais">País</label>
            <select id="pais" name="pais" value={formData.pais} onChange={handleChange}>
              <option value="">-- Seleccionar país --</option>
              {countriesList.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="paginas">Páginas</label>
            <input id="paginas" type="number" name="paginas" min="1" value={formData.paginas} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="diasLeidos">Días leídos</label>
            <input id="diasLeidos" type="number" name="diasLeidos" min="1" value={formData.diasLeidos} onChange={handleChange} />
          </div>

          <div className="modal-buttons">
            <button type="submit">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBookModal;
