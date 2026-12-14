import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";

interface ErrorBoundaryProps {
	label?: string;
	children: any;
}

interface ErrorBoundaryState {
	error: Error | null;
	info: string | null;
}

export function ErrorScreen({ title, body }: { title: string; body: string }) {
	return (
		<View style={styles.root}>
			<ScrollView contentContainerStyle={styles.content}>
				<Text style={styles.title}>{title}</Text>
				<Text style={styles.meta}>
					{`${Platform.OS} ${String(Platform.Version)}`}
				</Text>
				<Text style={styles.body} selectable>
					{body}
				</Text>
			</ScrollView>
		</View>
	);
}

export class ErrorBoundary extends React.Component<
	ErrorBoundaryProps,
	ErrorBoundaryState
> {
	state: ErrorBoundaryState = { error: null, info: null };

	static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
		return { error };
	}

	componentDidCatch(error: Error, info: any) {
		this.setState({ info: info?.componentStack ?? null });
		console.error(`[${this.props.label ?? "app"}] crash:`, error, info);
	}

	render() {
		if (this.state.error) {
			const body = [
				`${String(this.state.error.name)}: ${String(this.state.error.message)}`,
				"",
				String(this.state.error.stack ?? "").slice(0, 3000),
				"",
				"--- component stack ---",
				String(this.state.info ?? "").slice(0, 1500),
			].join("\n");
			return (
				<ErrorScreen
					title={`CRASH: ${this.props.label ?? "app"}`}
					body={body}
				/>
			);
		}
		return this.props.children;
	}
}

const styles = StyleSheet.create({
	root: {
		flex: 1,
		backgroundColor: "#1a0000",
		width: "100%",
	},
	content: {
		padding: 20,
		paddingTop: 50,
	},
	title: {
		color: "#ff5555",
		fontFamily: "Silkscreen",
		fontSize: 20,
		marginBottom: 6,
	},
	meta: {
		color: "#ffcc00",
		fontSize: 12,
		marginBottom: 12,
	},
	body: {
		color: "#ffffff",
		fontSize: 11,
		fontFamily: "monospace",
	},
});
