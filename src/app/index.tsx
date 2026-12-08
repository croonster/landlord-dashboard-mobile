import { formatGBP } from "@croonster/landlord-core";
import { setLandlord, useAppDispatch, useAppSelector, useGetMeQuery, useGetTaxEstimateQuery } from "@croonster/landlord-store";
import { skipToken } from "@reduxjs/toolkit/query";
import { Link, Redirect } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

const Stat = ({ label, pence }: { label: string; pence: number }) => (
  <View style={styles.card}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{formatGBP(pence)}</Text>
  </View>
);

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const taxYear = useAppSelector((s) => s.ui.selectedTaxYear);
  const landlordId = useAppSelector((s) => s.ui.selectedLandlordId);
  const me = useGetMeQuery();

  useEffect(() => {
    if (!landlordId && me.data?.landlords[0]) dispatch(setLandlord(me.data.landlords[0].id));
  }, [me.data, landlordId, dispatch]);

  const estimate = useGetTaxEstimateQuery(landlordId ? { taxYear, landlordId } : skipToken);

  if (me.error && "status" in me.error && me.error.status === 401) return <Redirect href="/sign-in" />;
  if (me.isLoading || estimate.isLoading) return <ActivityIndicator style={{ marginTop: 48 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Tax year {taxYear.replace("-", "/")}</Text>
      {estimate.data && (
        <>
          <Stat label="Property profit" pence={estimate.data.propertyProfit} />
          <Stat label="Section 24 tax reduction" pence={estimate.data.financeCostReduction} />
          <Stat label="Total estimated tax" pence={estimate.data.totalTax} />
        </>
      )}
      <Link href="/add-expense" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Add expense</Text>
        </Pressable>
      </Link>
      <Text style={styles.note}>An estimate to help you plan, not tax advice.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  heading: { fontSize: 20, fontWeight: "600" },
  card: { backgroundColor: "white", borderRadius: 8, padding: 16, borderWidth: 1, borderColor: "#e2e8f0" },
  label: { color: "#475569" },
  value: { fontSize: 24, fontWeight: "600", marginTop: 4 },
  button: { backgroundColor: "#0f172a", padding: 14, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "600" },
  note: { fontSize: 12, color: "#64748b" },
});
