import { useEffect, useMemo, useState } from 'react'
import { BarChart, Bar, CartesianGrid, Legend, PieChart, Pie, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './App.css'

const seed = [
  { id: 1, title: 'Monthly salary', amount: 4200, type: 'income', category: 'Salary', date: '2026-12-01' },
  { id: 2, title: 'Apartment rent', amount: 1450, type: 'expense', category: 'Housing', date: '2026-12-02' },
  { id: 3, title: 'Groceries', amount: 210, type: 'expense', category: 'Food', date: '2026-12-05' },
]
const empty = { title: '', amount: '', type: 'expense', category: 'Food', date: new Date().toISOString().slice(0, 10) }

function App() {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('expense-items') || 'null') || seed)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [filter, setFilter] = useState('All')

  useEffect(() => localStorage.setItem('expense-items', JSON.stringify(items)), [items])
  const totals = useMemo(() => items.reduce((a, x) => {
    a[x.type] += Number(x.amount)
    return a
  }, { income: 0, expense: 0 }), [items])
  const visible = filter === 'All' ? items : items.filter(x => x.category === filter)
  const pie = Object.entries(items.filter(x => x.type === 'expense').reduce((a, x) => {
    a[x.category] = (a[x.category] || 0) + Number(x.amount)
    return a
  }, {})).map(([name, value]) => ({ name, value }))
  const bars = ['income', 'expense'].map(type => ({ name: type, amount: totals[type] }))

  function submit(e) {
    e.preventDefault()
    const entry = { ...form, amount: Number(form.amount), id: editId || Date.now() }
    setItems(v => editId ? v.map(x => x.id === editId ? entry : x) : [entry, ...v])
    setForm(empty); setEditId(null)
  }
  function edit(x) { setForm({ ...x, amount: String(x.amount) }); setEditId(x.id) }
  function exportCsv() {
    const csv = ['Title,Amount,Type,Category,Date', ...items.map(x => [x.title, x.amount, x.type, x.category, x.date].join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = 'expenses.csv'; a.click(); URL.revokeObjectURL(url)
  }

  return <main className="app">
    <header><div><p className="eyebrow">Personal finance</p><h1>Expense Tracker</h1></div><button onClick={exportCsv}>Export CSV</button></header>
    <section className="summary">
      <article><span>Balance</span><strong>${(totals.income - totals.expense).toLocaleString()}</strong></article>
      <article><span>Income</span><strong className="income">${totals.income.toLocaleString()}</strong></article>
      <article><span>Expenses</span><strong className="expense">${totals.expense.toLocaleString()}</strong></article>
    </section>
    <section className="grid">
      <form onSubmit={submit} className="card">
        <h2>{editId ? 'Edit transaction' : 'Add transaction'}</h2>
        <input required placeholder="Description" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        <input required min="0.01" step="0.01" type="number" placeholder="Amount" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
        <div className="row"><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option value="expense">Expense</option><option value="income">Income</option></select><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{['Food','Housing','Transport','Entertainment','Salary','Other'].map(x => <option key={x}>{x}</option>)}</select></div>
        <input required type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        <button className="primary" type="submit">{editId ? 'Save changes' : 'Add transaction'}</button>
      </form>
      <div className="card chart"><h2>Spending by category</h2><ResponsiveContainer width="100%" height={240}><PieChart><Pie data={pie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} fill="#7c3aed" label /><Tooltip /></PieChart></ResponsiveContainer></div>
      <div className="card chart"><h2>Income vs expense</h2><ResponsiveContainer width="100%" height={240}><BarChart data={bars}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="amount" fill="#22c55e" /></BarChart></ResponsiveContainer></div>
    </section>
    <section className="card">
      <div className="section-head"><h2>Transactions</h2><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{['Food','Housing','Transport','Entertainment','Salary','Other'].map(x => <option key={x}>{x}</option>)}</select></div>
      <div className="list">{visible.map(x => <article key={x.id}><div><strong>{x.title}</strong><small>{x.category} · {x.date}</small></div><b className={x.type}>{x.type === 'income' ? '+' : '-'}${Number(x.amount).toLocaleString()}</b><div className="actions"><button onClick={() => edit(x)}>Edit</button><button onClick={() => setItems(v => v.filter(y => y.id !== x.id))}>Delete</button></div></article>)}</div>
    </section>
  </main>
}

export default App
