import type { Weather } from "@/lib/station/types";

export interface WeatherProvider {
  getWeather(location: string): Promise<Weather>;
}
