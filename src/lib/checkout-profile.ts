export type CheckoutCustomer = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
};

export function toCheckoutCustomer(user: CheckoutCustomer | null): CheckoutCustomer {
  if (!user) return { firstName: "", lastName: "", phone: "", email: "" };
  return {
    firstName: user.firstName.trim(),
    lastName: user.lastName.trim(),
    phone: user.phone.trim(),
    email: user.email.trim().toLowerCase(),
  };
}
