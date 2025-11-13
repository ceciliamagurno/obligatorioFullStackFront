import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  listaLibros: [],
};

export const librosSlice = createSlice({
    name: "libros",
    initialState,
    reducers: {
        cargarLibros: (state, action) => {
            state.listaLibros = action.payload;
        },
        crearLibro: (state, action) => {
            state.listaLibros.push(action.payload);
        },
        eliminarLibro: (state, action) => {
            const idToRemove = action.payload;
            state.listaLibros = state.listaLibros.filter((libro) => {
                // apoyar tanto `id` como `_id` según cómo venga el libro
                const libId = libro.id ?? libro._id;
                return libId !== idToRemove;
            });
        },
        updateLibro: (state, action) => {
            const updatedBook = action.payload;
            const index = state.listaLibros.findIndex(
                (b) => b._id === updatedBook._id || b.id === updatedBook.id
            );
            if (index !== -1) {
                state.listaLibros[index] = updatedBook;
            }
        },

    },
});

export const { cargarLibros, crearLibro, eliminarLibro, updateLibro } =
    librosSlice.actions;

export default librosSlice.reducer;
