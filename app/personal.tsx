import { styles } from "@/styles/personalStyles";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

export default function personal() {
    return (
        <ScrollView> 
            <Text style={styles.header}> Lets make it personal </Text>
            <Text style={[styles.boldText, {marginBottom: 15, marginLeft: 20}]}> Lets make Load Lifter truly yours. </Text>
            <Text style={[styles.subText, {marginBottom: 20, marginLeft: 20}]}> Add names, ages and household details so your task list reflects your real life, not someone else's. </Text>
            <Text style={[styles.subText, {textAlign: "center"}]}> Click a category below to personalise your setup. </Text>

            <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15}]}>
                <Text style={styles.buttonText}> Children </Text>
                {/* <Image source={{uri: "https://creazilla.com/media/silhouette/7991769/friendly-stickman"}} style={{width: 100, height: 100}}/>  */}
            </TouchableOpacity>

            <Text style={[styles.subText, {textAlign: "center"}]}> Add names and ages so we can tailor school, health and birthday tasks. </Text>
            <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15}]}>
                <Text style={styles.buttonText}> Pets </Text>
                {/* <Image source={{uri: "https://creazilla.com/media/silhouette/7991769/friendly-stickman"}} style={{width: 100, height: 100}}/>  */}
            </TouchableOpacity>

            <Text style={[styles.subText, {textAlign: "center"}]}> Add types and names so we can surface grooming, vet and registration reminders </Text>
            <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15}]}>
                <Text style={styles.buttonText}> Cars </Text>
                {/* <Image source={{uri: "https://creazilla.com/media/silhouette/7991769/friendly-stickman"}} style={{width: 100, height: 100}}/>  */}
            </TouchableOpacity>

            <Text style={[styles.subText, {textAlign: "center"}]}> Add car type and registration details so we can surface servicing, insurance and registration reminders. </Text>
            <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15}]}>
                <Text style={styles.buttonText}> Partner </Text>
                {/* <Image source={{uri: "https://creazilla.com/media/silhouette/7991769/friendly-stickman"}} style={{width: 100, height: 100}}/>  */}
            </TouchableOpacity>

            <Text style={[styles.subText, {textAlign: "center"}]}> Add age so we can personalise health and relationship tasks. </Text>
            <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15, width: 150}]}>
                <Text style={styles.buttonText} numberOfLines={1}> Ageing parents </Text>
                {/* <Image source={{uri: "https://creazilla.com/media/silhouette/7991769/friendly-stickman"}} style={{width: 100, height: 100}}/>  */}
            </TouchableOpacity>

            <Text style={[styles.subText, {textAlign: "center"}]}> Add names and living situations so we can support elder care, safety and health tasks. </Text>
            <Text style={[styles.boldText, {textAlign: "center", marginBottom: 20}]}> You can come back and update these at anytime. </Text>

             <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <TouchableOpacity style={[styles.button, styles.buttonBlue, { flex: 1, marginRight: 5 }]}>
                    <Text style={styles.buttonText}>Next</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.button, styles.buttonGrey, { flex: 1, marginLeft: 5 }]}>
                    <Text style={styles.buttonText}>Skip for now</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    )
}