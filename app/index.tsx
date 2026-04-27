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
      <Button title="View Tasks" onPress= {() => router.push("/view-tasks")} />
      <Button title="Lets make it personal" onPress={() => router.push("/personal")}/>
    </View>
  );
}
