import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const MaterialEditor: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-8">
      <Card className="bg-card rounded-lg shadow-md p-6 border border-border">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary">Gerenciar Materiais</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Aqui você poderá editar seus materiais em breve.</p>
        </CardContent>
      </Card>

      <Card className="bg-card rounded-lg shadow-md p-6 border border-border">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary">Gerenciar Funções</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Aqui você poderá editar suas funções em breve.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default MaterialEditor;