
// Import createSlice from Redux Toolkit.
// createSlice helps us create a Redux slice with reducers and actions.
import { createSlice } from "@reduxjs/toolkit";

// Define the initial state of authentication.
// This is the default state when the application starts.
const initialState = {
  status: false, // false means the user is not logged in.
  userData: null, // null means no user information is available.
};

// Create an authentication slice using createSlice().
const authSlice = createSlice({
  // Name of this slice.
  // It identifies this section of the Redux state.
  name: "auth",

  // Set the initial state for authentication.
  initialState,

  // Define reducer functions to update the authentication state.
  reducers: {

    // LOGIN REDUCER
    // This function runs when the login action is dispatched.
    login: (state, action) => {

      // Set status to true because the user has logged in.
      state.status = true;

      // Store the user information received through action.payload.
      state.userData = action.payload;
    },

    // LOGOUT REDUCER
    // This function runs when the logout action is dispatched.
    logout: (state, action) => {

      // Set status to false because the user has logged out.
      state.status = false;

      // Remove the user information from Redux state.
      state.userData = null;
    },
  },
});

// Export login and logout actions.
// These actions can be dispatched from React components.
export const { login, logout } = authSlice.actions;

// Export the reducer.
// This reducer will be registered in the Redux store.
export default authSlice.reducer;
