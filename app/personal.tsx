import { styles } from "@/styles/personalStyles";
import { ScrollView, Text, TouchableOpacity, View, Image } from "react-native";
import { router } from "expo-router";

export default function personal() {
    return (
        <ScrollView> 
            <Text style={styles.header}> Lets make it personal </Text>
            <Text style={[styles.boldText, {marginBottom: 15, marginLeft: 20}]}> Lets make Load Lifter truly yours. </Text>
            <Text style={[styles.subText, {marginBottom: 20, marginLeft: 20}]}> Add names, ages and household details so your task list reflects your real life, not someone else's. </Text>
            <Text style={[styles.subText, {textAlign: "center"}]}> Click a category below to personalise your setup. </Text>

            <View style={{ marginBottom: 20 }}>
                <Text style={[styles.subText, {textAlign: "center"}]}>
                    Add names and ages so we can tailor school, health and birthday tasks.
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'left', justifyContent: 'left' }}>
                    <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15}]}>
                        <Text style={styles.buttonText}> Children </Text>
                    </TouchableOpacity>
                    <Image source={{uri: "https://pics.freeicons.io/uploads/icons/png/16409949541582985683-512.png"}} style={{width: 60, height: 60, marginLeft: 20}}/>
                </View>
            </View>

            <View style={{ marginBottom: 20 }}>
                <Text style={[styles.subText, {textAlign: "center"}]}>
                    Add types and names so we can surface grooming, vet and registration reminders
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'left', justifyContent: 'left' }}>
                    <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15}]} onPress={() => router.push('/pets')}>
                        <Text style={styles.buttonText}> Pets </Text>
                    </TouchableOpacity>
                    <Image source={{uri: "https://pics.freeicons.io/uploads/icons/png/8584218761644664435-512.png"}} style={{width: 60, height: 60, marginLeft: 20}}/>
                </View>
            </View>

            <View style={{ marginBottom: 20 }}>
                <Text style={[styles.subText, {textAlign: "center"}]}>
                    Add car type and registration details so we can surface servicing, insurance and registration reminders.
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'left', justifyContent: 'left' }}>
                    <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15}]} onPress={() => router.push('/cars')}>
                        <Text style={styles.buttonText}> Cars </Text>
                    </TouchableOpacity>
                    <Image source={{uri: "https://pics.freeicons.io/uploads/icons/png/10320105721596026964-512.png"}} style={{width: 60, height: 60, marginLeft: 20}}/>
                </View>
            </View>

            <View style={{ marginBottom: 20 }}>
                <Text style={[styles.subText, {textAlign: "center"}]}>
                    Add age so we can personalise health and relationship tasks.
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'left', justifyContent: 'left' }}>
                    <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15}]} onPress={() => router.push('/partner')}>
                        <Text style={styles.buttonText}> Partner </Text>
                    </TouchableOpacity>
                    <Image source={{uri: "https://pics.freeicons.io/uploads/icons/png/326301991586787866-512.png"}} style={{width: 60, height: 60, marginLeft: 20}}/>
                </View>
            </View>

            <View style={{ marginBottom: 20 }}>
                <Text style={[styles.subText, {textAlign: "center"}]}>
                    Add names and living situations so we can support elder care, safety and health tasks.
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'left', justifyContent: 'left' }}>
                    <TouchableOpacity style={[styles.button, styles.buttonGreen, {marginBottom: 15, width: 150}]} onPress={() => router.push('/ageingparents')}>
                        <Text style={styles.buttonText} numberOfLines={1}> Ageing parents </Text>
                    </TouchableOpacity>
                    <Image source={{uri: "https://pics.freeicons.io/uploads/icons/png/857844771684947811-512.png"}} style={{width: 60, height: 60, marginLeft: 20}}/>
                </View>
            </View>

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