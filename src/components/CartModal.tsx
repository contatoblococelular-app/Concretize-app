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
      <DialogContent className="w-[95%] max-w-lg p-8 md:max-w-3xl md:p-10 animate-[slideIn_0.3s_ease-out]"> {/* Aumentado max-w e padding */}
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-foreground md:text-4xl"> {/* Aumentado text-3xl e md:text-4xl */}
            Seu Carrinho de Compras
          </DialogTitle>
        </DialogHeader>
        <div id="cart-items" className="max-h-[60vh] overflow-y-auto pr-4">
          {cartItems.length === 0 ? (
            <p className="py-4 text-muted-foreground text-lg">Seu carrinho está vazio.</p> {/* Aumentado text-lg */}
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-border py-4 sm:py-5 transition-all duration-300 ease-in-out hover:bg-primary/5 hover:px-2 sm:hover:px-5 hover:rounded-lg sm:hover:mx-[-20px]"
              >
                <div className="flex-1 mb-4 sm:mb-0">
                  <div className="mb-1 text-lg font-semibold text-foreground sm:text-xl"> {/* Aumentado text-lg e sm:text-xl */}
                    {item.name}
                  </div>
                  <div className="text-primary font-semibold text-lg sm:text-xl"> {/* Aumentado text-lg e sm:text-xl */}
                    R$ {item.price.toFixed(2).replace(".", ",")}
                  </div>
                  <div className="mt-3 flex items-center">
                    <AppButton
                      variant="primary"
                      className="h-9 w-9 rounded-full p-0 text-lg sm:h-10 sm:w-10 sm:text-xl" // Aumentado h, w, text-lg, sm:h, sm:w, sm:text-xl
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
                      className="mx-3 w-14 rounded-md border border-input p-2 text-center text-lg text-foreground sm:mx-4 sm:w-16" // Aumentado w, p, text-lg, sm:w
                    />
                    <AppButton
                      variant="primary"
                      className="h-9 w-9 rounded-full p-0 text-lg sm:h-10 sm:w-10 sm:text-xl" // Aumentado h, w, text-lg, sm:h, sm:w, sm:text-xl
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </AppButton>
                  </div>
                </div>
                <AppButton
                  variant="outline"
                  className="border-destructive text-destructive hover:bg-destructive hover:text-white mt-6 sm:mt-0" // Aumentado mt-6
                  onClick={() => removeFromCart(item.id)}
                >
                  Remover
                </AppButton>
              </div>
            ))
          )}
        </div>
        <div className="mt-6 border-t-2 border-border pt-5 text-right text-2xl font-bold text-foreground md:text-3xl"> {/* Aumentado text-2xl e md:text-3xl */}
          Total: R$ <span id="cart-total">{cartTotal.toFixed(2).replace(".", ",")}</span>
        </div>
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:justify-end"> {/* Aumentado gap-6 */}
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