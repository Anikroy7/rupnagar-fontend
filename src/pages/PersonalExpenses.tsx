import { FormEvent, useEffect, useState } from "react";
import { Check, Plus, Trash2, Wallet } from "lucide-react";
import Layout from "@/components/Layout";
import { personalExpenseService, type PersonalExpenseResponse } from "@/services/personalExpenseService";

const PersonalExpenses = () => {
  const [purpose, setPurpose] = useState("");
  const [price, setPrice] = useState("");
  const [expenses, setExpenses] = useState<PersonalExpenseResponse[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    personalExpenseService.getMyPersonalExpenses().then(setExpenses);
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const numericPrice = Number(price);

    if (!purpose.trim() || !Number.isFinite(numericPrice) || numericPrice < 0) {
      return;
    }

    setIsSaving(true);
    try {
      const expense = await personalExpenseService.createPersonalExpense({
        purpose: purpose.trim(),
        price: numericPrice,
      });
      setExpenses((current) => [expense, ...current]);
      setPurpose("");
      setPrice("");
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (expenseId: string) => {
    await personalExpenseService.deletePersonalExpense(expenseId);
    setExpenses((current) => current.filter((expense) => expense._id !== expenseId));
  };

  const total = expenses.reduce((sum, expense) => sum + expense.price, 0);

  return (
    <Layout>
      <section className="section-padding">
        <div className="container mx-auto max-w-3xl">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Wallet className="h-6 w-6 text-secondary" />
              <h1 className="text-2xl font-bold text-foreground">My Expenses</h1>
            </div>
            <p className="text-sm text-muted-foreground">Keep a private record of your personal expenses.</p>
          </div>

          <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-4 items-end">
              <div>
                <label htmlFor="expense-purpose" className="text-xs text-muted-foreground mb-1 block">Purpose</label>
                <input id="expense-purpose" value={purpose} onChange={(event) => setPurpose(event.target.value)} placeholder="e.g. Groceries" className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none" required />
              </div>
              <div>
                <label htmlFor="expense-price" className="text-xs text-muted-foreground mb-1 block">Price</label>
                <input id="expense-price" type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0.00" className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none" required />
              </div>
              <button type="submit" disabled={isSaving} className="gold-gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
                {saved ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {saved ? "Saved" : isSaving ? "Saving..." : "Add expense"}
              </button>
            </div>
          </form>

          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-foreground">Expense history</h2>
            <span className="text-sm text-muted-foreground">Total: ${total.toFixed(2)}</span>
          </div>
          <div className="space-y-3">
            {expenses.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center text-sm text-muted-foreground">No expenses added yet.</div>
            ) : expenses.map((expense) => (
              <div key={expense._id} className="glass-card rounded-xl px-5 py-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{expense.purpose}</p>
                  <p className="text-xs text-muted-foreground">{new Date(expense.createdAt).toLocaleDateString()}</p>
                </div>
                <span className="font-semibold text-foreground">${expense.price.toFixed(2)}</span>
                <button type="button" onClick={() => handleDelete(expense._id)} aria-label={`Delete ${expense.purpose}`} className="p-2 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PersonalExpenses;