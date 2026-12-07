import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EstimateForm } from "./EstimateForm";
import type { EstimatePricing } from "@/lib/estimate";

const pricing: EstimatePricing = {
  monosplit: {
    "Moins de 20 m2": 1100,
    "De 20 à 40 m2": 1300,
    "De 40 à 60 m2": 1600,
    "Plus de 60 m2": null,
  },
  multisplit: {
    "Bi-split (2 unités)": 2200,
    "Tri-split (3 unités)": 3100,
    "Quadri-split (4 unités)": 4000,
    "Quintuple-split (5 unités)": 4900,
  },
  gainable: {
    base: 2500,
    perOutlet: 400,
    outletsPerRoomSize: { under20: 1, between20And60: 2, over60: 3 },
  },
  maintenance: {
    simplePerIndoorUnit: 90,
    completePerIndoorUnit: 140,
    perOutdoorUnit: 40,
  },
};

function advanceToNextStep() {
  act(() => {
    vi.advanceTimersByTime(260);
  });
}

describe("Cartes du calculateur", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("affiche les détails des prestations, des types et des puissances dans les choix", () => {
    vi.useFakeTimers();
    render(<EstimateForm pricing={pricing} />);

    expect(
      screen.getByText(
        "Étude et conseil (puissance, emplacement, type de clim)",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Installation soignée et conforme"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Installation/ }));
    advanceToNextStep();

    expect(
      screen.getByText("1 unité intérieure pour 1 pièce"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Diffusion discrète et homogène dans toute la maison"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Monosplit/ }));
    advanceToNextStep();

    expect(
      screen.getByText("Puissance indicative : ≈ 1,5 – 2,5 kW"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Puissance indicative : ≥ 5,0 kW"),
    ).toBeInTheDocument();
  });

  it("affiche les étapes et mentions des deux types d'entretien", () => {
    vi.useFakeTimers();
    render(<EstimateForm pricing={pricing} />);

    fireEvent.click(screen.getByRole("radio", { name: /Entretien/ }));
    advanceToNextStep();

    expect(
      screen.getByText("Retrait et nettoyage des filtres"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Vérification de l'état général"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Entretien rapide (≈ 15 à 30 min)"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("À faire régulièrement (1 à 3 fois/an)"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Nettoyage de la turbine (ventilateur)"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Nettoyage du bac à condensats et de l'évacuation"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Entretien complet (≈ 45 min à 1 h 30)"),
    ).toBeInTheDocument();
    expect(screen.getByText("Recommandé (1 fois/an)")).toBeInTheDocument();
  });

  it("affiche les étapes associées aux trois types de dépannage", () => {
    vi.useFakeTimers();
    render(<EstimateForm pricing={pricing} />);

    fireEvent.click(screen.getByRole("radio", { name: /Dépannage/ }));
    advanceToNextStep();

    expect(screen.getByText("Contrôle de l'alimentation")).toBeInTheDocument();
    expect(
      screen.getByText("Vérification des connexions et cartes électroniques"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Contrôle de la charge de fluide frigorigène"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Recherche et réparation de fuite (si besoin)"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Diagnostic de l'anomalie (bruit, fuite, odeur, code erreur)",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Réparation ou remplacement des pièces défectueuses"),
    ).toBeInTheDocument();
  });

  it("affiche le nombre d'unités et le conseil commun dans les choix multisplit", () => {
    vi.useFakeTimers();
    render(<EstimateForm pricing={pricing} />);

    fireEvent.click(screen.getByRole("radio", { name: /Installation/ }));
    advanceToNextStep();
    fireEvent.click(screen.getByRole("radio", { name: /Multisplit/ }));
    advanceToNextStep();

    expect(
      screen.getByRole("radio", { name: /Bi-split.*2 unités intérieures/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: /Tri-split.*3 unités intérieures/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: /Quadri-split.*4 unités intérieures/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", {
        name: /Quintuple-split.*5 unités intérieures/,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText("Idéal pour plusieurs pièces (logement complet)"),
    ).toHaveLength(4);
  });

  it("affiche les indications de bouches sur les choix gainable", () => {
    vi.useFakeTimers();
    render(<EstimateForm pricing={pricing} />);

    fireEvent.click(screen.getByRole("radio", { name: /Installation/ }));
    advanceToNextStep();
    fireEvent.click(screen.getByRole("radio", { name: /Gainable/ }));
    advanceToNextStep();

    expect(screen.getByText("1 seule bouche de gainable")).toBeInTheDocument();
    expect(screen.getByText("2 à 3 bouches de gainable")).toBeInTheDocument();
    expect(
      screen.getByText("3 bouches de gainable ou plus"),
    ).toBeInTheDocument();
  });
});
