import type { WeatherProvider } from "@/lib/weather/types";

export const openWeatherProvider: WeatherProvider = {
  async getWeather() {
    throw new Error("OpenWeather provider is a V0 extension point and is not enabled by default.");
  }
};
