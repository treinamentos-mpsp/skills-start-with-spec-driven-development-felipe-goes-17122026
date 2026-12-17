import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { WeatherData } from "../types/weather";
import { WeatherCard } from "./WeatherCard";

const weather: WeatherData = {
  location: {
    id: 1,
    name: "São Paulo",
    latitude: -23.55,
    longitude: -46.63,
    country: "Brasil",
    country_code: "BR",
    admin1: "São Paulo",
  },
  current: {
    temperature_2m: 24,
    apparent_temperature: 25,
    weather_code: 1,
    wind_speed_10m: 10,
    relative_humidity_2m: 62,
  },
  daily: {
    time: [
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
    ],
    temperature_2m_max: [28, 29, 27, 26, 30, 25, 24],
    temperature_2m_min: [18, 19, 17, 16, 20, 15, 14],
    weather_code: [0, 1, 2, 3, 61, 95, 45],
  },
};

describe("WeatherCard", () => {
  it("CA2.1-CA2.4: apresenta os dados observáveis do clima atual", () => {
    render(<WeatherCard data={weather} />);

    const card = screen.getByLabelText("Clima atual para São Paulo");
    expect(card).toHaveTextContent("24°C");
    expect(card).toHaveTextContent("Sensação: 25°C");
    expect(card).toHaveTextContent("Principalmente limpo");
    expect(card).toHaveTextContent("Vento: 10 km/h");
    expect(card).toHaveTextContent("Umidade: 62%");
  });

  it("CA5.1-CA5.3: apresenta sete dias com máximas, mínimas e condições WMO", () => {
    render(<WeatherCard data={weather} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    const entries = within(forecast).getAllByRole("listitem");

    expect(entries).toHaveLength(7);
    const expected = [
      ["17/12/2026", "Céu limpo", "28°C", "18°C"],
      ["18/12/2026", "Principalmente limpo", "29°C", "19°C"],
      ["19/12/2026", "Parcialmente nublado", "27°C", "17°C"],
      ["20/12/2026", "Encoberto", "26°C", "16°C"],
      ["21/12/2026", "Chuva fraca", "30°C", "20°C"],
      ["22/12/2026", "Tempestade", "25°C", "15°C"],
      ["23/12/2026", "Névoa", "24°C", "14°C"],
    ];

    expected.forEach(([date, description, max, min], index) => {
      expect(entries[index]).toHaveTextContent(date);
      expect(entries[index]).toHaveTextContent(description);
      expect(entries[index]).toHaveTextContent(max);
      expect(entries[index]).toHaveTextContent(min);
      expect(
        within(entries[index]).getByRole("img", { name: description }),
      ).toBeVisible();
    });
  });
});
