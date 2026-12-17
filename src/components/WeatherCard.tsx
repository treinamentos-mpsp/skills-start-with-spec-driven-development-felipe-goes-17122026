import { formatTemperature } from "../lib/temperature";
import { getWmoDescription, getWmoEmoji } from "../lib/wmo";
import type { WeatherData } from "../types/weather";

interface WeatherCardProps {
  data: WeatherData;
}

export function WeatherCard({ data }: WeatherCardProps) {
  const { location, current, daily } = data;
  const description = getWmoDescription(current.weather_code);

  return (
    <div className="w-full max-w-md space-y-4">
      <section
        className="rounded-xl bg-white p-6 shadow-lg"
        aria-label={`Clima atual para ${location.name}`}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {location.name}
            </h2>
            <p className="text-sm text-gray-500">
              {location.admin1 ? `${location.admin1}, ` : ""}
              {location.country}
            </p>
          </div>
          <span className="text-5xl" role="img" aria-label={description}>
            {getWmoEmoji(current.weather_code)}
          </span>
        </div>

        <div className="mt-4">
          <p className="text-6xl font-light text-gray-800">
            {formatTemperature(current.temperature_2m, "C")}
          </p>
          <p className="mt-1 text-gray-500">
            Sensação: {formatTemperature(current.apparent_temperature, "C")}
          </p>
          <p className="mt-1 text-gray-600">{description}</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-gray-600">
          <p>
            <span className="font-medium">Vento:</span>{" "}
            {Math.round(current.wind_speed_10m)} km/h
          </p>
          <p>
            <span className="font-medium">Umidade:</span>{" "}
            {current.relative_humidity_2m}%
          </p>
        </div>
      </section>

      <section
        className="rounded-xl bg-white p-6 shadow-lg"
        aria-label={`Previsão de 7 dias para ${location.name}`}
      >
        <h2 className="mb-4 text-xl font-bold text-gray-800">
          Próximos 7 dias
        </h2>
        <ul className="space-y-2">
          {daily.time.map((time, index) => {
            const dailyDescription = getWmoDescription(
              daily.weather_code[index],
            );
            const [year, month, day] = time.split("-");

            return (
              <li
                key={time}
                className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-lg bg-sky-50 p-3"
                aria-label={`Previsão para ${day}/${month}/${year}`}
              >
                <div>
                  <p className="font-medium text-gray-800">
                    {day}/{month}/{year}
                  </p>
                  <p className="text-sm text-gray-600">{dailyDescription}</p>
                </div>
                <div className="text-right">
                  <span
                    className="mr-2 text-2xl"
                    role="img"
                    aria-label={dailyDescription}
                  >
                    {getWmoEmoji(daily.weather_code[index])}
                  </span>
                  <span className="font-medium text-gray-800">
                    {formatTemperature(daily.temperature_2m_max[index], "C")}
                  </span>
                  {" / "}
                  <span className="text-gray-600">
                    {formatTemperature(daily.temperature_2m_min[index], "C")}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
