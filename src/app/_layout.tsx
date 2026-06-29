//import { DarkTheme, ThemeProvider } from "@react-navigation/native";
import { ThemeProvider, DarkTheme } from 'expo-router/react-navigation';
import { Stack } from "expo-router";

export default function RootLayout() {
  const myTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: 'white',
      //background: 'black',
    }
  }
  return (
    <ThemeProvider value={myTheme}>
    <Stack 
      screenOptions={{ headerShown: false }} 
      />
    </ThemeProvider>
  );
}
