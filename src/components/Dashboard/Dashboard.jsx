import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../store/slices/authSlice";
import { useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { cargarLibros, eliminarLibro, updateLibro } from "../../store/slices/librosSlice";
import AddBookModal from "../../modal/AddBookModal";
import EditBookModal from "../../modal/EditBookModal";
import GenrePieChart from "./GenrePieChart";
import CountryBarChart from "./CountryBarChart";
import UsageStats from "./UsageStats";
import ChangePlan from '../Plan/ChangePlan';
import "../../dashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const books = useSelector((state) => state.libros?.listaLibros ?? []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");

  console.log("DEBUG USER DESDE DASHBOARD:", user);

  const planNormalized = String(user?.plan ?? "").toLowerCase().trim();

  const getBookLimit = () => {
    if (planNormalized === "plus") return 10;
    return Infinity;
  };

  const MAX_BOOKS = getBookLimit();
  const canAddBook = Number.isFinite(MAX_BOOKS) ? books.length < MAX_BOOKS : true;

  const filtrarLibrosPorFecha = () => {
    if (!fechaDesde && !fechaHasta) return books;

    return books.filter((libro) => {
      if (!libro.fechaLectura) return false;

      const fechaLibro = new Date(libro.fechaLectura);
      const desde = fechaDesde ? new Date(fechaDesde) : null;
      const hasta = fechaHasta ? new Date(fechaHasta) : null;

      if (desde && fechaLibro < desde) return false;
      if (hasta && fechaLibro > hasta) return false;

      return true;
    });
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (!storedUser || !storedToken) {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    if (!user) return;

  const fetchBooks = async () => {
      setLoading(true);
      setError("");
      try {
        if (!token) {
          setError("No autorizado. Redirigiendo al login...");
          dispatch(logout());
          navigate("/login");
          return;
        }
        const res = await fetch(`${API_URL}/v1/books`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: token,
          },
        });

        const data = await res.json().catch(() => null);
      
        if (!res.ok) {
          if (res.status === 401) {
            setError(data?.message || "Sesión expirada. Inicia sesión de nuevo.");
            dispatch(logout());
            navigate("/login");
            return;
          }

          setError(data?.message || `Error (${res.status})`);
          return;
        }

        if (Array.isArray(data)) {
          const librosNormalizados = data.map((libro) => ({
            ...libro,
            id: libro.id ?? libro._id,
          }));

          dispatch(cargarLibros(librosNormalizados));
        } else if (data && typeof data === "object" && data.message) {
          console.log("API devolvió mensaje en lugar de array de libros:", data.message);
          dispatch(cargarLibros([]));
       
        } else {
          setError("Respuesta inesperada del servidor al solicitar libros");
        }
      } catch {
        setError("No se pudo conectar con el servidor");
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [user, dispatch, token, navigate]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Seguro que querés eliminar este libro?")) return;

    try {
      const res = await fetch(`${API_URL}/v1/books/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
      });

      const data = await res.json().catch(() => ({}));
      console.log("DEBUG: DELETE response status:", res.status, "body:", data);

      if (!res.ok) {
        alert(data.message || `Error al eliminar el libro (status ${res.status})`);
        return;
      }

      dispatch(eliminarLibro(id));
    } catch {
      alert("Error de conexión al eliminar el libro");
    }
  };

  const handleEditClick = (libro) => {
    setSelectedBook(libro);
    setIsEditModalOpen(true);
  };

  const handleBookUpdated = (updatedBook) => {
    const normalized = {
      ...updatedBook,
      id: updatedBook.id ?? updatedBook._id,
    };
    dispatch(updateLibro(normalized));
  };

  return (
    <div className="dashboard-container">
      {isModalOpen && (
        <AddBookModal token={token} onClose={() => setIsModalOpen(false)} />
      )}
      {isEditModalOpen && selectedBook && (
        <EditBookModal
          libro={selectedBook}
          token={token}
          onClose={() => setIsEditModalOpen(false)}
          onBookUpdated={handleBookUpdated}
        />
      )}
      <div className="dashboard-header">
        <Link to="/login" onClick={handleLogout} className="logout-link">
          Cerrar sesión
        </Link>
        <h2>Bienvenido a tu app de Lectura</h2>
      </div>
      {loading ? (
        <p>Cargando libros...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : (
        <>
          <div className="charts-row">
            <GenrePieChart />
            <CountryBarChart />
          </div>
          <UsageStats />
       
     
          <div className="books-section">
            <h3>Libros registrados:</h3>

            {canAddBook ? (
              <div style={{ marginBottom: 12 }}>
                <button onClick={() => setIsModalOpen(true)}>
                  Agregar Nuevo Libro
                </button>
              </div>
            ) : null}

            <div className="filtro-fechas">
              <label>
                Desde:{" "}
                <input
                  type="date"
                  value={fechaDesde}
                  onChange={(e) => setFechaDesde(e.target.value)}
                />
              </label>
              <label>
                Hasta:{" "}
                <input
                  type="date"
                  value={fechaHasta}
                  onChange={(e) => setFechaHasta(e.target.value)}
                />
              </label>
              <button onClick={() => { setFechaDesde(""); setFechaHasta(""); }}>
                Limpiar filtro
              </button>
            </div>

            {books.length ? (
              <table className="books-table">
                <thead>
                  <tr>
                    <th>Título</th>
                    <th>Autor</th>
                    <th>Género</th>
                    <th>País</th>
                    <th>Fecha de lectura</th>
                    <th>Páginas</th>
                    <th>Días leídos</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrarLibrosPorFecha().map((libro) => (
                    <tr key={libro.id ?? libro._id}>
                      <td>{libro.titulo}</td>
                      <td>{libro.autor || "-"}</td>
                      <td>{libro.genero || "-"}</td>
                      <td>{libro.pais || "-"}</td>
                      <td>
                        {libro.fechaLectura
                          ? new Date(libro.fechaLectura).toLocaleDateString("es-ES")
                          : "-"}
                      </td>
                      <td>{libro.paginas ?? "-"}</td>
                      <td>{libro.diasLeidos ?? "-"}</td>
                      <td>
                         <button onClick={() => handleEditClick(libro)}>Editar</button>
                         <button onClick={() => handleDelete(libro.id ?? libro._id)}> Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state" role="status" aria-live="polite">
                  <div style={{ height: 6 }} />
                <p style={{ margin: 0 }}>No hay libros cargados.</p>
              </div>
            )}
          </div>

            {/* Agregar botón ahora está arriba del filtro de fecha */}

             <ChangePlan />
        </>
      )}
    
    </div>
  );
};

export default Dashboard;
