import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  MdClose,
  MdMenu,
  MdOutlineDarkMode,
  MdOutlineLightMode,
} from "react-icons/md";
import { signOut } from "firebase/auth";
import { toast } from "react-toastify";
import Logo from "../Logo/Logo";
import { firebaseAuth } from "../../Utils/firebaseConfig";
import { applyTheme } from "../../Utils/theme";
import "./header.scss";

const LINKS = [
  { to: "/dashboard", label: "Home", end: true },
  { to: "/dashboard/create-meeting", label: "Create meeting" },
  { to: "/dashboard/my-meetings", label: "My meetings" },
  { to: "/dashboard/meetings", label: "All meetings" },
];

const Header = () => {
  const { userInfo, theme } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isDark = theme === "dark-theme";

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKeyDown);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  const toggleTheme = () => {
    const next = isDark ? "light-theme" : "dark-theme";
    applyTheme(next);
    dispatch({ type: "SET_THEME", payload: next });
  };

  const logOut = () =>
    signOut(firebaseAuth).catch((error) => {
      console.error("Log out failed", error);
      toast.error("Couldn't log you out. Try again.");
    });

  return (
    <header className="top-nav">
      <div className="top-nav__inner">
        <Link className="top-nav__brand" to="/dashboard">
          <Logo />
        </Link>

        <div
          id="main-menu"
          className={`top-nav__menu ${menuOpen ? "is-open" : ""}`}
        >
          <nav aria-label="Main">
            {LINKS.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="top-nav__account">
            {userInfo.userImg && (
              <img
                src={userInfo.userImg}
                alt=""
                width="32"
                height="32"
                referrerPolicy="no-referrer"
              />
            )}
            <span className="top-nav__name">
              {userInfo.name || userInfo.email}
            </span>
            <button type="button" className="text-btn" onClick={logOut}>
              Log out
            </button>
          </div>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={isDark ? "Use light mode" : "Use dark mode"}
        >
          {isDark ? <MdOutlineLightMode /> : <MdOutlineDarkMode />}
        </button>
        <button
          type="button"
          className="icon-btn top-nav__toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <MdClose /> : <MdMenu />}
        </button>
      </div>
    </header>
  );
};

export default Header;
