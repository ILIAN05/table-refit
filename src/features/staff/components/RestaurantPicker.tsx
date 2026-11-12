import { rememberRestaurant, type RestaurantChoice } from "@/lib/restaurant-choice";

/** Only shown to people who work in more than one restaurant; the choice is remembered on this device. */
export function RestaurantPicker({
  choices,
  currentId,
  storageKey,
}: {
  choices: RestaurantChoice[];
  currentId: string;
  storageKey: string;
}) {
  if (choices.length < 2) return null;
  return (
    <select
      aria-label="Restaurant kiezen"
      className="h-12 rounded-xl border border-border bg-card px-3 text-base"
      value={currentId}
      onChange={(e) => {
        rememberRestaurant(storageKey, e.target.value);
        window.location.reload();
      }}
    >
      {choices.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
