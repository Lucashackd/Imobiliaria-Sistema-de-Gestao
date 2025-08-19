import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  getMetadata,
  listAll
} from 'firebase/storage';
import { storage } from '../firebase';
import type { ComprovanteInfo } from '../types/cliente';

export class ComprovantesService {

  async uploadComprovante(
    clienteId: string,
    campo: string,
    file: File
  ): Promise<string> {
    try {
      const timestamp = Date.now();
      const fileExtension = file.name.split('.').pop();
      const fileName = `${campo}_${timestamp}.${fileExtension}`;
      const filePath = `comprovantes/${clienteId}/${fileName}`;

      const storageRef = ref(storage, filePath);
      const snapshot = await uploadBytes(storageRef, file);

      const downloadURL = await getDownloadURL(snapshot.ref);

      return downloadURL;

    } catch (error) {
      throw new Error(`Erro ao enviar comprovante: ${error}`);
    }
  }

  async downloadComprovante(url: string, fileName: string) {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.target = '_blank';

      const downloadUrl = url.includes('?')
        ? `${url}&download=${encodeURIComponent(fileName)}`
        : `${url}?download=${encodeURIComponent(fileName)}`;

      link.href = downloadUrl;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch {
      window.open(url, '_blank');
    }
  }

  async deleteComprovante(url: string) {
    try {
      const pathMatch = url.match(/o\/(.*?)\?/);
      if (!pathMatch) throw new Error('URL inválida');

      const filePath = decodeURIComponent(pathMatch[1]);
      const storageRef = ref(storage, filePath);

      await deleteObject(storageRef);

    } catch {
      throw new Error('Erro ao excluir arquivo');
    }
  }

  async getComprovanteInfo(url: string): Promise<ComprovanteInfo> {
    try {
      const pathMatch = url.match(/o\/(.*?)\?/);
      if (!pathMatch) throw new Error('URL inválida');

      const filePath = decodeURIComponent(pathMatch[1]);
      const storageRef = ref(storage, filePath);
      const metadata = await getMetadata(storageRef);

      return {
        url,
        fileName: metadata.name,
        uploadedAt: new Date(metadata.timeCreated),
        size: metadata.size,
        type: metadata.contentType || 'unknown'
      };

    } catch {
      throw new Error('Erro ao obter informações do arquivo');
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  async getComprovantesDetalhes(comprovantes: Record<string, string>): Promise<Record<string, ComprovanteInfo>> {
    const detalhes: Record<string, ComprovanteInfo> = {};

    for (const [campo, url] of Object.entries(comprovantes)) {
      try {
        const info = await this.getComprovanteInfo(url);
        detalhes[campo] = info;
      } catch {
        detalhes[campo] = {
          url,
          fileName: `${campo}_comprovante`,
          uploadedAt: new Date(),
          size: 0,
          type: 'unknown'
        };
      }
    }

    return detalhes;
  }

  async deleteAllClienteFiles(clienteId: string): Promise<void> {
    try {
      const folderRef = ref(storage, `comprovantes/${clienteId}`);
      const listResult = await listAll(folderRef);

      // Deletar todos os arquivos na pasta do cliente
      const deletePromises = listResult.items.map(itemRef => deleteObject(itemRef));
      await Promise.all(deletePromises);
    } catch (error) {
      console.error("Erro ao deletar arquivos do cliente:", error);
      // Não lançar erro para não impedir outras operações
    }
  }
}

export const comprovantesService = new ComprovantesService();
