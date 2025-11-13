import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { crearLibro } from "../store/slices/librosSlice";
import "./addBookModal.css";

const API_URL = import.meta.env.VITE_API_URL;

const AddBookModal = ({ onClose }) => {
  const dispatch = useDispatch();

  const [genresList, setGenresList] = useState([]);
  const [countriesList, setCountriesList] = useState([]);

  const [newBookTitle, setNewBookTitle] = useState("");
  const [newBookAuthor, setNewBookAuthor] = useState("");
  const [newBookFechaLectura, setNewBookFechaLectura] = useState("");
  const [newBookGenero, setNewBookGenero] = useState("");
  const [newBookPais, setNewBookPais] = useState("");
  const [newBookPaginas, setNewBookPaginas] = useState("");
  const [newBookDiasLeidos, setNewBookDiasLeidos] = useState("");

  const [addingBook, setAddingBook] = useState(false);
  const [addBookError, setAddBookError] = useState("");

  useEffect(() => {
    const fetchLists = async () => {
      try {
        const res = await fetch(`${API_URL}/catalogs`, {
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          console.warn("No se pudo obtener /catalogs, status:", res.status);
          return;
        }

        const data = await res.json();

        if (Array.isArray(data.genres)) setGenresList(data.genres);
        if (Array.isArray(data.countries)) setCountriesList(data.countries);
      } catch (err) {
        console.error("Error al obtener listas:", err);
      }
    };

    fetchLists();
  }, []);

  const handleAddBook = async (e) => {
    e.preventDefault();

    const titulo = newBookTitle.trim();
    const autor = newBookAuthor.trim();
    const fechaLectura = newBookFechaLectura.trim();
    const genero = newBookGenero.trim();
    const pais = newBookPais.trim();
    const paginasVal = parseInt(newBookPaginas, 10);
    const diasLeidosVal = parseInt(newBookDiasLeidos, 10);

    if (!titulo) return setAddBookError("El título es obligatorio.");
    if (!autor) return setAddBookError("El autor es obligatorio.");
    if (!fechaLectura || !/^\d{4}-\d{2}-\d{2}$/.test(fechaLectura))
      return setAddBookError("La fecha de lectura es obligatoria.");
    if (!genero) return setAddBookError("El género es obligatorio.");
    if (!pais) return setAddBookError("El país es obligatorio.");
    if (isNaN(paginasVal) || paginasVal < 1)
      return setAddBookError("Las páginas deben ser un número mayor a 0.");
    if (isNaN(diasLeidosVal) || diasLeidosVal < 1)
      return setAddBookError("Los días leídos deben ser un número mayor a 0.");

    setAddBookError("");
    setAddingBook(true);

    const bookData = {
      titulo,
      autor,
      fechaLectura,
      genero,
      pais,
      paginas: paginasVal,
      diasLeidos: diasLeidosVal,
    };

    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`${API_URL}/v1/books`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify(bookData),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setAddBookError(data.message || `Error (${res.status}) al crear libro.`);
        return;
      }

      const created = {
        ...bookData,
        ...data,
        id: data.id ?? data._id ?? `tmp-${Date.now()}`,
      };

      dispatch(crearLibro(created));
      onClose();
    } catch (err) {
      console.error("Error al agregar libro:", err);
      setAddBookError("Error de conexión con el servidor.");
    } finally {
      setAddingBook(false);
    }
  };



  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>
          &times;
        </button>

        <h3>Agregar un nuevo libro</h3>

        <form onSubmit={handleAddBook}>
          <div className="form-group">
            <label htmlFor="titulo">Título</label>
            <input
              type="text"
              id="titulo"
              value={newBookTitle}
              onChange={(e) => setNewBookTitle(e.target.value)}
              placeholder="Título del libro"
            />
          </div>

          <div className="form-group">
            <label htmlFor="autor">Autor</label>
            <input
              type="text"
              id="autor"
              value={newBookAuthor}
              onChange={(e) => setNewBookAuthor(e.target.value)}
              placeholder="Autor del libro"
            />
          </div>

          <div className="form-group">
            <label htmlFor="fechaLectura">Fecha de Lectura</label>
            <input
              type="date"
              id="fechaLectura"
              value={newBookFechaLectura}
              onChange={(e) => setNewBookFechaLectura(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="genero">Género</label>
            <select
              id="genero"
              value={newBookGenero}
              onChange={(e) => setNewBookGenero(e.target.value)}
            >
              <option value="">-- Seleccionar género --</option>
              {genresList.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="pais">País</label>
            <select
              id="pais"
              value={newBookPais}
              onChange={(e) => setNewBookPais(e.target.value)}
            >
              <option value="">-- Seleccionar país --</option>
              {countriesList.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="paginas">Páginas</label>
            <input
              type="number"
              id="paginas"
              value={newBookPaginas}
              onChange={(e) => setNewBookPaginas(e.target.value)}
              placeholder="Número de páginas"
              min="1"
            />
          </div>

          <div className="form-group">
            <label htmlFor="diasLeidos">Días Leídos</label>
            <input
              type="number"
              id="diasLeidos"
              value={newBookDiasLeidos}
              onChange={(e) => setNewBookDiasLeidos(e.target.value)}
              placeholder="Días dedicados a la lectura"
              min="1"
            />
          </div>

          <button type="submit" disabled={addingBook}>
            {addingBook ? "Agregando..." : "Agregar Libro"}
          </button>

          {addBookError && <p className="error">{addBookError}</p>}
        </form>
      </div>
    </div>
  );
};

export default AddBookModal;
