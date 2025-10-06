import React, { useEffect } from "react";
import { SavedTrace } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Trash2, FolderOpen, Star, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import AppButton from "@/components/AppButton";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useTraceData } from "@/hooks/data/useTraceData"; // Importar useTraceData

const Library: React.FC = () => {
  const { user } = useAuth();
  const calculatorState = useCalculatorState();
  const { userId } = calculatorState;
  const { savedTraces, fetchSavedTraces } = useTraceData(userId); // Usar useTraceData

  const {
    deleteSavedTrace,
    clearAllSavedTraces,
    setTraceAsDefault,
    loadTrace,
  } = useTraceManagement();
  
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.id) {
      fetchSavedTraces(); // Chamar fetchSavedTraces aqui
    }
  }, [user?.id, fetchSavedTraces]);

  const handleDelete = async (traceId: string) => {
    try {
      await deleteSavedTrace(traceId);
      toast.success("Traço salvo excluído com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir traço salvo:", error);
      toast.error("Erro ao excluir traço salvo.");
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllSavedTraces();
      toast.success("Todos os traços salvos foram excluídos!");
    } catch (error) {
      console.error("Erro ao excluir todos os traços salvos:", error);
      toast.error("Erro ao excluir todos os traços salvos.");
    }
  };

  const handleSetDefault = async (trace: SavedTrace) => {
    try {
      await setTraceAsDefault(trace);
      toast.success("Traço definido como padrão com sucesso!");
    } catch (error) {
      console.error("Erro ao definir traço como padrão:", error);
      toast.error("Erro ao definir traço como padrão.");
    }
  };

  const handleLoadTraceAndNavigate = (trace: SavedTrace) => {
    loadTrace(trace);
    toast.success(`Projeto "${trace.project_name}" carregado. Redirecionando para a página principal.`);
    navigate("/calculator-ii"); // Navega de volta para a página de gerenciamento de projetos
  };

  if (!user) {
    return (
      <div className="container mx-auto p-4 text-center">
        <h1 className="text-2xl font-bold mb-4">Biblioteca de Projetos</h1>
        <p className="text-muted-foreground">Por favor, faça login para acessar sua biblioteca de projetos.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="bg-card rounded-lg shadow-md p-6 border border-border mb-8">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mr-2">
              <ArrowLeft className="h-5 w-5" />
              <span className="sr-only">Voltar</span>
            </Button>
            <h1 className="text-xl font-semibold text-primary text-center sm:text-left">
              Meus Projetos Salvos
            </h1>
          </div>
          {savedTraces && savedTraces.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <AppButton variant="destructive" className="text-sm h-8">Limpar Todos</AppButton>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Isso excluirá permanentemente todos os seus traços salvos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearAll}>Continuar</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {savedTraces && savedTraces.length === 0 ? (
          <p className="text-muted-foreground">Nenhum traço salvo ainda. Salve um projeto para vê-lo aqui.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome do Projeto</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Tamanho da Forma (L)</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {savedTraces && savedTraces.map((trace) => (
                  <TableRow key={trace.id}>
                    <TableCell className="font-medium">{trace.project_name}</TableCell>
                    <TableCell>{format(new Date(trace.project_date), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                    <TableCell>{trace.form_size}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 rounded-full text-blue-600 hover:bg-blue-100"
                          onClick={() => handleLoadTraceAndNavigate(trace)}
                          title="Carregar Traço"
                        >
                          <FolderOpen className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 rounded-full text-yellow-500 hover:bg-yellow-100"
                          onClick={() => handleSetDefault(trace)}
                          title="Definir como Padrão"
                        >
                          <Star className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 rounded-full text-destructive hover:bg-red-100"
                              title="Excluir Traço"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Isso excluirá permanentemente o traço salvo "{trace.project_name}".
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(trace.id)}>Continuar</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;