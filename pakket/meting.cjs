// Alleen geaggregeerde gebruiksregistraties. Een casus bevat alle pogingen.
function measure(data) {
  if (!Array.isArray(data?.cases) || !data.cases.length)
    throw Error("Geen vergelijkbare opdrachten.");
  const unique = new Set();
  const blocked = [];
  const totals = {};
  for (const side of ["before", "after"]) {
    let input = 0,
      output = 0,
      accepted = 0,
      attempts = 0;
    for (const row of data.cases) {
      const result = row?.[side];
      if (
        !row ||
        typeof row.id !== "string" ||
        !row.id.trim() ||
        !result ||
        !Array.isArray(result.attempts) ||
        !result.attempts.length ||
        typeof result.accepted !== "boolean" ||
        typeof result.evidence !== "string" ||
        !result.evidence.trim()
      )
        throw Error(
          "Onvolledige meting. Registreer alle pogingen, uitkomst en bewijs.",
        );
      if (side === "before") {
        if (unique.has(row.id)) throw Error("Dubbele proef.");
        unique.add(row.id);
      }
      for (const key of ["model", "settings", "criteria"]) {
        if (
          typeof result[key] !== "string" ||
          !result[key].trim() ||
          result[key] !== row.before[key]
        )
          throw Error(
            "Gebruik hetzelfde model, instellingen en criteria voor beide metingen.",
          );
      }
      if (result.accepted) accepted++;
      else blocked.push(row.id + "/" + side);
      for (const attempt of result.attempts) {
        if (
          !Number.isSafeInteger(attempt?.input) ||
          attempt.input <= 0 ||
          !Number.isSafeInteger(attempt.output) ||
          attempt.output < 0
        )
          throw Error("Ongeldige tokentelling.");
        attempts++;
        input += attempt.input;
        output += attempt.output;
      }
    }
    const total = input + output;
    if (!Number.isSafeInteger(total)) throw Error("Te grote meting.");
    totals[side] = {
      input,
      output,
      total,
      attempts,
      accepted,
      perAccepted: accepted ? total / accepted : null,
    };
  }
  return {
    ...totals,
    blocked: !!blocked.length,
    failed: blocked,
    savedTokens: blocked.length
      ? null
      : totals.before.total - totals.after.total,
  };
}
module.exports = { measure };
