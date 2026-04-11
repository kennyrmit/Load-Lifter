import { router } from "expo-router";
import { Button, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* easy way to test on mobile, remove when done testing */}
      <Button
        title="Create Task"
        onPress={() => router.push("/tasks/create")}
      />
    </View>
  );
}
