import { router } from "expo-router";
import { View } from "react-native";
import { Button, Header } from "@/components/ui";
import { Colors } from "@/constants/colors";

export default function NotFoundScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <Header title="Page not found" subtitle="This link doesn't lead anywhere in Healix." />
      <View style={{ paddingHorizontal: 20 }}>
        <Button label="Go to Home" onPress={() => router.replace("/")} />
      </View>
    </View>
  );
}
