import { useRestaurant } from "../hooks";

/** Tells owners and managers when the Table ReFit team has suspended the account. */
export function AccountBanner({ restaurantId }: { restaurantId: string }) {
  const restaurant = useRestaurant(restaurantId);
  if (restaurant.data?.account_status !== "suspended") return null;
  return (
    <div
      role="alert"
      className="bg-destructive px-4 py-3 text-center font-semibold text-destructive-foreground"
    >
      Dit account is geschorst: gasten kunnen niet bestellen. Neem contact op met Table ReFit.
    </div>
  );
}
