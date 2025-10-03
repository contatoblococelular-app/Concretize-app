import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import AppButton from "@/components/AppButton";
import { CartItem } from "@/hooks/useCart";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  cartTotal: number;
  updateQuantity: (id: string, newQuantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  checkout: () => void;
}

const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  cartTotal,
  updateQuantity,
  removeFromCart,
  clearCart,
  checkout,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[90%] max-w-md p-6 md:max-w-xl md:p-8 animate-[slideIn_0.3s_ease-out]"> {/* Revertido w, max-w, p */}
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground md:text-3xl"> {/* Revertido text-2xl, md:text-3xl */}
            Seu Carrinho de Compras
          </DialogTitle>
        </DialogHeader>
        <div id="cart-items" className="max-h-[60vh] overflow-y-auto pr-4">
          {cartItems.length === 0 ? (
            <p className="py-4 text-muted-foreground text-base">Seu carrinho está vazio.</p> {/* Revertido text-base */}
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-border py-4 sm:py-5 transition-all duration-300 ease-in-out hover:bg-primary/5 hover:px-2 sm:hover:px-5 hover:rounded-lg sm:hover:mx-[-20px]"
              >
                <div className="flex-1 mb-4 sm:mb-0">
                  <div className="mb-1 text-base font-semibold text-foreground sm:text-lg"> {/* Revertido text-base, sm:text-lg */}
                    {item.name}
                  </div>
                  <div className="text-primary font-semibold text-base sm:text-lg"> {/* Revertido text-base, sm:text-lg */}
                    R$ {item.price.toFixed(2).replace(".", ",")}
                  </div>
                  <div className="mt-3 flex items-center">
                    <AppButton
                      variant="primary"
                      className="h-8 w-8 rounded-full p-0 text-base sm:h-9 sm:w-9 sm:text-lg" // Revertido h, w, text-base, sm:h, sm:w, sm:text-lg
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      -
                    </AppButton>
                    <input
                      type="number"
                      value={item.quantity}
                      min="1"
                      onChange={(e) =>
                        updateQuantity(item.id, parseInt(e.target.value))
                      }
                      className="mx-3 w-12 rounded-md border border-input p-2 text-center text-base text-foreground sm:mx-3 sm:w-14" // Revertido w, text-base, sm:w
                    />
                    <AppButton
                      variant="primary"
                      className="h-8 w-8 rounded-full p-0 text-base sm:h-9 sm:w-9 sm:text-lg" // Revertido h, w, text-base, sm:h, sm:w, sm:text-lg
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </AppButton>
                  </div>
                </div>
                <AppButton
                  variant="outline"
                  className="border-destructive text-destructive hover:bg-destructive hover:text-white mt-6 sm:mt-0"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remover
                </AppButton>
              </div>
            ))
          )}
        </div>
        <div className="mt-6 border-t-2 border-border pt-5 text-right text-xl font-bold text-foreground md:text-2xl"> {/* Revertido text-xl, md:text-2xl */}
          Total: R$ <span id="cart-total">{cartTotal.toFixed(2).replace(".", ",")}</span>
        </div>
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:justify-end"> {/* Revertido gap-4 */}
          <AppButton variant="outline" onClick={clearCart}>
            Esvaziar Carrinho
          </AppButton>
          <AppButton onClick={checkout}>Finalizar Compra</AppButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CartModal;