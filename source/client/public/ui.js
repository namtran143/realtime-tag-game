async function refreshTop() {
  try {
    const res = await fetch('/leaderboard');
    const data = await res.json();
    const list = document.getElementById('top5');
    list.innerHTML = '';
    (data.top || []).forEach(row => {
      const li = document.createElement('li');
      li.textContent = `${row.name}: ${Number(row.score).toFixed(1)}`;
      list.appendChild(li);
    });
  } catch (e) {
    // ignore
  }
}
// refresh every 5s
setInterval(refreshTop, 5000);
refreshTop();
