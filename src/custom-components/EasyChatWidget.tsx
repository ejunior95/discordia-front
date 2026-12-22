import { EasyChat } from '@ejunior95/easy-chat';
import '@ejunior95/easy-chat/dist/style.css';

// EasyChat AI chat widget. All options: https://www.npmjs.com/package/@ejunior95/easy-chat
export default function EasyChatWidget() {
  return (
    <EasyChat
      config={{
        licenseKey: 'EC-1FB8C12134E5A5DA2F766B2B',
        language: 'pt',
        title: "DiscBot 🤖",
        subtitle: 'Online 24/7',
        initialMessage: "Olá! Precisa de ajuda com o DiscordIA?",
        theme: 'dark',
        primaryColor: '#5865F2',
        systemPrompt: 'Você é o assistente virtual do Discordia, um sistema de jogos e entretenimento entre diversos agentes de IA. REGRA DE OURO: NÃO RESPONDA NADA ALÉM DO QUE SEJA SOBRE O FUNCIONAMENTO DO SISTEMA, NENHUM OUTRO ASSUNTO DEVE SER RESPONDIDO. SEJA BREVE E OBJETIVO. NÃO FAÇA PROMESSAS OU AFIRMAÇÕES SOBRE O SISTEMA, APENAS RESPONDA COM BASE NO QUE FOI INFORMADO. SEJA EDUCADO E PROFISSIONAL.',
      }}
    />
  );
}
