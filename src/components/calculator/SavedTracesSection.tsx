import React from "react";
import { SavedTrace } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Trash2, FolderOpen, Star } from "lucide-react";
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
import AppButton from "../AppButton";

interface SavedTracesSectionProps {
  savedTraces: SavedTrace[];
  onLoadTrace: (trace: SavedTrace) => void;
  onDeleteSavedTrace: (traceId: string) => Promise<void>;
  onClearAllSavedTraces: () => Promise<void>;
  onSetAsDefault: (traceId: string) => Promise<void>;
}

const SavedTracesSection: React.FC<SavedTracesSectionProps> = ({
  savedTraces,
  onLoadTrace,
  onDeleteSavedTrace,
  onClearAllSavedTraces,
  onSetAsDefault,
}) => {
  const handleDelete = async (traceId: string) => {
    try {
      await onDeleteSavedTrace(traceId);
      toast.success("Traço salvo excluído com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir traço salvo:", error);
      toast.error("Erro ao excluir traço salvo.");
    }
  };

  const handleClearAll = async () => {
    try {
      await onClearAllSavedTraces();
      toast.success("Todos os traços salvos foram excluídos!");
    } catch (error) {
      console.error("Erro ao excluir todos os traços salvos:", error);
      toast.error("Erro ao excluir todos os traços salvos.");
    }
  };

  const handleSetDefault = async (traceId: string) => {
    try {
      await onSetAsDefault(traceId);
      toast.success("Traço definido como padrão com sucesso!");
    } catch (error) {
      console.error("Erro ao definir traço como padrão:", error);
      toast.error("Erro ao definir traço como padrão.");
    }
  };

  return (
    <div className="mt-8 bg-card rounded-lg shadow-md p-6 border border-border">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-primary">Traços Salvos</h3>
        {savedTraces.length > 0 && (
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

      {savedTraces.length === 0 ? (
        <p className="text-muted-foreground">Nenhum traço salvo ainda. Salve um projeto para vê-lo aqui.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome do Projeto</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Tamanho da Forma (m³)</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {savedTraces.map((trace) => (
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
                        onClick={() => onLoadTrace(trace)}
                        title="Carregar Traço"
                      >
                        <FolderOpen className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 rounded-full text-yellow-500 hover:bg-yellow-100"
                        onClick={() => handleSetDefault(trace.id)}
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
  );
};

export default SavedTracesSection;