import { cssColors } from "@/constants/Color";
import { updateSettings, useSettings } from "@/constants/Settings";
import { syncMusic } from "@/constants/Sound";
import { clearHighScores } from "@/constants/Storage";
import { MenuStateType, useAppState } from "@/hooks/useAppState";
import { useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import SimplePopupView from "./SimplePopupView";
import StylizedButton from "./StylizedButton";

export default function OptionsMenu() {
	const [ appState, setAppState, _appendAppState, popAppState ] = useAppState();
	const settings = useSettings();
	const [ confirmClear, setConfirmClear ] = useState(false);
	const inGame = appState.containsGameMode() != undefined;

	return <SimplePopupView style={[{ justifyContent: 'center', padding: 16 }]}>
		<Text style={styles.title}>OPTIONS</Text>

		<SettingRow title="Sound" description="Blocks, bombs, lines and game over">
			<Switch
				value={settings.soundEnabled}
				onValueChange={(value) => updateSettings({ soundEnabled: value })}
				trackColor={{ false: '#333333', true: '#00C8B4' }}
				thumbColor={'white'}
			/>
		</SettingRow>

		<SettingRow title="Music" description="Background chiptune loop">
			<Switch
				value={settings.musicEnabled}
				onValueChange={(value) => {
					updateSettings({ musicEnabled: value });
					syncMusic();
				}}
				trackColor={{ false: '#333333', true: '#9B59FF' }}
				thumbColor={'white'}
			/>
		</SettingRow>

		<SettingRow title="Vibration" description="Haptics when placing a piece">
			<Switch
				value={settings.hapticsEnabled}
				onValueChange={(value) => updateSettings({ hapticsEnabled: value })}
				trackColor={{ false: '#333333', true: '#FF6347' }}
				thumbColor={'white'}
			/>
		</SettingRow>

		{!inGame &&
			<StylizedButton
				text={confirmClear ? "Tap again to confirm" : "Clear High Scores"}
				onClick={async () => {
					if (!confirmClear) {
						setConfirmClear(true);
						return;
					}
					await clearHighScores();
					setConfirmClear(false);
				}}
				backgroundColor={confirmClear ? cssColors.brightNiceRed : cssColors.spaceGray}
			></StylizedButton>
		}

		{ inGame &&
			<StylizedButton onClick={() => { setAppState(MenuStateType.MENU) }} text="Quit Run" backgroundColor={cssColors.brightNiceRed}></StylizedButton>
		}

		<StylizedButton onClick={popAppState} text="Back" backgroundColor={cssColors.spaceGray}></StylizedButton>

		<Text style={styles.about}>balok! v1.1.0 · TamaPixel</Text>
		<Text style={styles.aboutSmall}>MIT License · github.com/ReffkiAndreaPratama/balok</Text>
	</SimplePopupView>
}

function SettingRow({ title, description, children }: { title: string, description?: string, children?: any }) {
	return <View style={styles.settingRow}>
		<View style={styles.settingText}>
			<Text style={styles.settingTitle}>{title}</Text>
			{description && <Text style={styles.settingDesc}>{description}</Text>}
		</View>
		{children}
	</View>
}

const styles = StyleSheet.create({
	title: {
		color: 'white',
		fontSize: 30,
		fontFamily: 'Silkscreen',
		marginBottom: 16,
	},
	settingRow: {
		width: '100%',
		maxWidth: 340,
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginTop: 8,
		marginBottom: 8,
		paddingHorizontal: 8,
	},
	settingText: {
		flex: 1,
		marginRight: 10,
	},
	settingTitle: {
		color: 'white',
		fontSize: 16,
		fontFamily: 'Silkscreen'
	},
	settingDesc: {
		color: 'rgb(160, 160, 160)',
		fontSize: 8,
		fontFamily: 'Silkscreen'
	},
	about: {
		color: 'rgb(140, 140, 140)',
		fontSize: 12,
		fontFamily: 'Silkscreen',
		marginTop: 18,
		textAlign: 'center',
	},
	aboutSmall: {
		color: 'rgb(90, 90, 90)',
		fontSize: 8,
		fontFamily: 'Silkscreen',
		marginTop: 4,
		textAlign: 'center',
	}
});
