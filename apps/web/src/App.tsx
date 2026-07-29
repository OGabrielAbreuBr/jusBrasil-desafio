import { SearchAutocomplete } from "./components/SearchAutocomplete";

export function App() {
  return (
    <main>
      <header className="topbar">
        <a className="brand" href="/" aria-label="Farol Jurídico — início">
          <span className="brand-mark" aria-hidden="true">
            FJ
          </span>
          <span>Farol Jurídico</span>
        </a>
        <span className="tagline">Informação para decisões mais claras</span>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <div className="eyebrow">
          <span aria-hidden="true" />
          Pesquisa jurídica simplificada
        </div>
        <h1 id="page-title">
          Encontre um caminho
          <br />
          para a sua <em>questão.</em>
        </h1>
        <p className="lead">
          Pesquise temas jurídicos em uma experiência rápida, direta e feita
          para todos.
        </p>
        <SearchAutocomplete />
      </section>

      <footer>
        <span>Conteúdo demonstrativo</span>
        <span>Desafio técnico Justarter</span>
      </footer>
    </main>
  );
}

