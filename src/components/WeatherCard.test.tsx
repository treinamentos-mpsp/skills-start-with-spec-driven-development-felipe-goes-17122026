import { render, screen } from "@testing-library/react";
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
    weather_code: [0, 1, 2, 3, 61, 95, 0],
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
    const entries = forecast.querySelectorAll("li");

    expect(entries).toHaveLength(7);
    expect(entries[0]).toHaveTextContent("17/12/2026");
    expect(entries[0]).toHaveTextContent("Céu limpo");
    expect(entries[0]).toHaveTextContent("28°C");
    expect(entries[0]).toHaveTextContent("18°C");
    expect(entries[5]).toHaveTextContent("22/12/2026");
    expect(entries[5]).toHaveTextContent("Tempestade");
    expect(entries[5]).toHaveTextContent("25°C");
    expect(entries[5]).toHaveTextContent("15°C");
  });
});
