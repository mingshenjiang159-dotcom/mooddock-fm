import type { WeatherProvider } from "@/lib/weather/types";

export const mockWeatherProvider: WeatherProvider = {
  async getWeather() {
    return "rainy";
  }
};
