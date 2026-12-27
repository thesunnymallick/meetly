import { createReducer } from "@reduxjs/toolkit";
import { getSavedTheme } from "../Utils/theme";

export const emptyUser = { userId: "", name: "", email: "", userImg: "" };

const initialState = {
  userInfo: emptyUser,
  // false until Firebase has told us whether somebody is signed in
  authReady: false,
  theme: getSavedTheme(),
};

export const authReducer = createReducer(initialState, (builder) => {
  builder
    .addCase("LOGIN_USER", (state, action) => {
      state.userInfo = action.payload;
      state.authReady = true;
    })
    .addCase("LOGOUT_USER", (state) => {
      state.userInfo = emptyUser;
      state.authReady = true;
    })
    .addCase("SET_THEME", (state, action) => {
      state.theme = action.payload;
    });
});
