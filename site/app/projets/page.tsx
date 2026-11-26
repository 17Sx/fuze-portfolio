import type { Metadata } from "next";
import { BOOKS, projects } from "@/lib/projects";
import { PageHead } from "@/components/PageHead";
import { ProjectsFolder } from "./ProjectsFolder";

export const metadata: Metadata = {
  title: "Projets",
  description: "Serveurs Minecraft, sociétés, livres et événements de Fuze III.",
};

/** Projets : une fiche « classeur » centrée (onglets par catégorie, projet principal à la une). */
export default function ProjetsPage() {
  return (
    <div className="px-4 pb-24 md:px-6">
      {/* titre et fiche dans la même colonne centrée */}
      <div className="mx-auto max-w-4xl">
        <PageHead title="Projets" />
      </div>
      <ProjectsFolder projects={projects} books={BOOKS} />
    </div>
  );
}
