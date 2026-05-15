import { MaterialIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

// MaterialIcons (Google's older "filled" set) overlaps almost completely with
// the Material Symbols names used in the HTML mockups. We pass the snake_case
// names through directly — @expo/vector-icons normalizes underscores to dashes.
type MIName = ComponentProps<typeof MaterialIcons>["name"];

type Props = {
  name: string;
  size?: number;
  color?: string;
  style?: ComponentProps<typeof MaterialIcons>["style"];
};

export function Icon({ name, size = 24, color = "#181d19", style }: Props) {
  return <MaterialIcons name={name.replace(/_/g, "-") as MIName} size={size} color={color} style={style} />;
}
