import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: JSON.parse(localStorage.getItem("user")) || null,
  token: localStorage.getItem("token") || null,
  plan: localStorage.getItem("plan") || null,  
  isAuthenticated: !!localStorage.getItem("token"),
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      state.user = action.payload.user;

      const rawToken = action.payload.token;
      const token = rawToken && rawToken !== "undefined" && rawToken !== "null" ? rawToken : null;

      state.token = token;
      state.isAuthenticated = !!token;

      // Normalizar y guardar el plan
      const rawPlan = action.payload.plan;
      const plan = rawPlan && rawPlan !== "undefined" && rawPlan !== "null" ? rawPlan : null;
      state.plan = plan;

      // Guardar en localStorage para mantener la sesión (solo si hay token válido)
      localStorage.setItem("user", JSON.stringify(action.payload.user));
      if (token) {
        localStorage.setItem("token", token);
      } else {
        localStorage.removeItem("token");
      }
      if (plan) {
        localStorage.setItem("plan", plan); 
      } else {
        localStorage.removeItem("plan");
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.plan = null;  
      state.isAuthenticated = false;

      // Limpiar almacenamiento local
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("plan"); 
    },
    updatePlan: (state, action) => {
      const newPlan = action.payload;
      state.plan = newPlan;
      if (newPlan) {
        localStorage.setItem("plan", newPlan);
      } else {
        localStorage.removeItem("plan");
      }
    },
  },
});

export const { login, logout, updatePlan } = authSlice.actions;
export default authSlice.reducer;