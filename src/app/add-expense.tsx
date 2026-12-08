import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_KEYS, pounds, transactionInputSchema, type ExpenseCategory } from "@croonster/landlord-core";
import { useCreateTransactionMutation, useListPropertiesQuery } from "@croonster/landlord-store";
import { router } from "expo-router";
import { useState } from "react";
import { Button, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";

export default function AddExpense() {
  const { data: properties = [] } = useListPropertiesQuery();
  const [createTransaction, { isLoading }] = useCreateTransactionMutation();
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [category, setCategory] = useState<ExpenseCategory>("repairsAndMaintenance");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    const parsed = transactionInputSchema.safeParse({
      kind: "expense",
      category,
      propertyId,
      amountPence: pounds(Number(amount)),
      date: new Date().toISOString().slice(0, 10),
      description: description || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the details");
      return;
    }
    await createTransaction(parsed.data).unwrap();
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Property</Text>
      {properties.map((p) => (
        <Pressable key={p.id} onPress={() => setPropertyId(p.id)} style={[styles.chip, propertyId === p.id && styles.chipOn]}>
          <Text>{p.nickname}</Text>
        </Pressable>
      ))}
      <Text style={styles.label}>Category</Text>
      {EXPENSE_CATEGORY_KEYS.filter((k) => k !== "rentARoomExpenses").map((k) => (
        <Pressable key={k} onPress={() => setCategory(k)} style={[styles.chip, category === k && styles.chipOn]}>
          <Text>{EXPENSE_CATEGORIES[k]}</Text>
        </Pressable>
      ))}
      <Text style={styles.label}>Amount (£)</Text>
      <TextInput style={styles.input} keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
      <Text style={styles.label}>Description</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title={isLoading ? "Saving…" : "Save expense"} onPress={save} disabled={isLoading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  label: { fontWeight: "600", marginTop: 8 },
  chip: { padding: 10, borderRadius: 6, borderWidth: 1, borderColor: "#cbd5e1" },
  chipOn: { borderColor: "#0f172a", backgroundColor: "#e2e8f0" },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 6, padding: 10 },
  error: { color: "#b91c1c" },
});
