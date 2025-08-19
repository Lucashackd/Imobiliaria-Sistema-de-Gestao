import { UserSearch, Eye } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { formatCPF, formatPhone } from "@/lib/formatters";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TabsContent } from "@/components/ui/tabs";
import { ScrollToTopButton } from "@/components/ui/scroll-to-top-button";
import { useClientes } from "@/contexts/cliente-context";
import { EditClienteModal } from "@/components/Forms/edit-cliente-modal";
import type { Cliente } from "@/types/cliente";
import { ClienteDetails } from "@/components/Contents/cliente-details";

export function ListaClientes() {
  const { clientes } = useClientes();
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [currentCliente, setCurrentCliente] = useState<Cliente | null>(null);

  // Sincronizar cliente atual com o selecionado
  useEffect(() => {
    if (selectedCliente) {
      setCurrentCliente(selectedCliente);
    }
  }, [selectedCliente]);

  // Função para atualizar o cliente após edição
  const handleClienteUpdated = (clienteAtualizado: Cliente) => {
    setCurrentCliente(clienteAtualizado);
  };

  // Filtrar clientes baseado no termo de pesquisa
  const filteredClientes = useMemo(() => {
    if (!searchTerm.trim()) {
      return clientes;
    }

    const searchLower = searchTerm.toLowerCase();
    return clientes.filter((cliente) => {
      const nomeMatch = cliente.nome.toLowerCase().includes(searchLower);
      const cpfMatch = String(cliente.cpf).includes(searchTerm);
      const telefoneMatch = cliente.telefone
        .toLowerCase()
        .includes(searchLower);
      const construtoraMatch = cliente.construtora
        .toLowerCase()
        .includes(searchLower);

      return nomeMatch || cpfMatch || telefoneMatch || construtoraMatch;
    });
  }, [clientes, searchTerm]);

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingCliente(null);
  };

  // Se um cliente está selecionado, mostrar os detalhes
  if (selectedCliente && currentCliente) {
    return (
      <TabsContent value="lista-clientes">
        <ClienteDetails
          cliente={currentCliente}
          onBack={() => {
            setSelectedCliente(null);
            setCurrentCliente(null);
          }}
          onClienteUpdated={handleClienteUpdated}
        />
      </TabsContent>
    );
  }

  return (
    <TabsContent value="lista-clientes">
      <Card>
        <CardHeader>
          <CardTitle>Lista de Clientes</CardTitle>

          <CardDescription>
            Clique em um cliente para ver os detalhes.
          </CardDescription>

          <CardAction>
            <div className="relative sm:w-64 w-38">
              <UserSearch className="hidden sm:block absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />

              <Input
                type="text"
                placeholder="Pesquisar cliente"
                className="px-1 sm:pl-8"
                value={searchTerm}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchTerm(event.target.value)
                }
              />
            </div>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 overflow-y-auto py-1">
          {filteredClientes.map((cliente) => {
            return (
              <Card
                key={cliente.id}
                className="cursor-pointer hover:shadow-md transition-shadow hover:bg-stone-50"
                onClick={() => {
                  setSelectedCliente(cliente);
                  window.scrollTo({ top: 0, behavior: "auto" });
                }}
              >
                <CardContent className="px-4">
                  <div className="flex flex-col gap-3">
                    {/* Linha 1: Nome e Botão */}
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold truncate pr-2">
                        {cliente.nome}
                      </h3>
                      <Button
                        size={"sm"}
                        variant={"secondary"}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCliente(cliente);
                        }}
                        className="h-8 px-3 shrink-0"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        <span className="hidden sm:inline">Detalhes</span>
                      </Button>
                    </div>

                    {/* Linha 2: Informações principais */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span>
                        <span className="font-medium text-foreground">
                          CPF:
                        </span>{" "}
                        {formatCPF(String(cliente.cpf))}
                      </span>
                      <span>
                        <span className="font-medium text-foreground">
                          Telefone:
                        </span>{" "}
                        {formatPhone(cliente.telefone)}
                      </span>
                      <span className="sm:col-span-2 lg:col-span-1">
                        <span className="font-medium text-foreground">
                          Construtora:
                        </span>{" "}
                        {cliente.construtora}
                      </span>
                    </div>

                    {/* Linha 3: Informações de cadastro */}
                    <div className="text-xs text-muted-foreground border-t pt-2">
                      Cadastrado por {cliente.createdBy} em{" "}
                      {cliente.createdAt.toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filteredClientes.length === 0 && clientes.length > 0 && (
            <div className="text-center py-8 text-gray-500">
              <UserSearch className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Nenhum cliente encontrado para "{searchTerm}"</p>
              <p className="text-sm">Tente usar outro termo de pesquisa</p>
            </div>
          )}

          {clientes.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <UserSearch className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Nenhum cliente cadastrado</p>
            </div>
          )}
        </CardContent>

        {/* Modal de edição */}
        {editingCliente && (
          <EditClienteModal
            cliente={editingCliente}
            isOpen={isEditModalOpen}
            onClose={handleCloseEditModal}
          />
        )}
      </Card>

      {/* Botão voltar ao topo */}
      <ScrollToTopButton />
    </TabsContent>
  );
}
