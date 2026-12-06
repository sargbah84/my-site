import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import Header from "./components/Header";
import Nav from "./components/Nav";
import Preloader from "./components/Preloader";
import Portfolio from "./components/Portfolio";
import Skills from "./components/Skills";
import About from './components/About';
import Tools from './components/Tools';
import FreeTools from './components/FreeTools';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Data from './data.json';

import 'bootstrap/dist/css/bootstrap.css';
import "./app.scss";

const data = Data.data[0];

// Fades sections in as they scroll into view. A MutationObserver picks up
// elements React adds later (filtered cards, tab panes).
const useReveal = () => {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }),
      { threshold: 0.12 }
    );
    const watch = () =>
      document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => io.observe(el));
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
};

function App() {
  useReveal();
  return (
    <div className="App">
      <Preloader signature={data.signature} />
      <Nav data={data} />
      <Header data={data} />
      <About data={data} />
      <Skills data={data} />
      <Portfolio data={data} />
      <Tools data={data} />
      <FreeTools data={data} />
      <Contact data={data} />
      <Footer data={data} />
    </div>
  );
}

const rootElement = document.getElementById("root");
createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);