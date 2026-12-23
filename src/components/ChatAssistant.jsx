import * as React from 'react';
import { Avatar, Box, Button, Dialog, IconButton, Paper, Stack, TextField, Tooltip, Typography } from '@mui/material';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import { Link as RouterLink } from 'react-router-dom';
import { getAssistantReply } from '../utils/chatAssistant';

const greeting = {
  id: 'greeting',
  role: 'assistant',
  text: 'Hi! Ask me about Power Gurus or search for an item by name, brand, or category.',
  products: [],
};

const formatPrice = price => (typeof price === 'number' ? `$${price.toFixed(2)}` : 'Price not listed');

function ProductResult({ product }) {
  const productId = product?._id || product?.id;

  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.paper' }}>
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        {product.image && (
          <Box component="img" src={product.image} alt="" loading="lazy" sx={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 1, flexShrink: 0 }} />
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
            {product.name || 'Unnamed item'}
          </Typography>
          <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
            {formatPrice(product.price)}
          </Typography>
        </Box>
      </Stack>
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
        {product.brand && <Typography variant="caption">Brand: {product.brand}</Typography>}
        {product.category && <Typography variant="caption">Category: {product.category}</Typography>}
        {product.stock !== undefined && <Typography variant="caption">Stock: {product.stock}</Typography>}
        {typeof product.rating === 'number' && <Typography variant="caption">Rating: {product.rating.toFixed(1)}/5</Typography>}
      </Stack>
      {product.description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, overflowWrap: 'anywhere' }}>
          {product.description}
        </Typography>
      )}
      {productId && (
        <Button component={RouterLink} to={`/product/${productId}`} size="small" sx={{ mt: 1, px: 0 }}>
          View item details
        </Button>
      )}
    </Paper>
  );
}

function ChatAssistant({ products, catalogLoading, catalogError }) {
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState([greeting]);
  const conversationEndRef = React.useRef(null);

  React.useEffect(() => {
    conversationEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const sendMessage = event => {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;

    const reply = getAssistantReply(text, products, { catalogLoading, catalogError });
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setMessages(current => [...current, { id: `${id}_user`, role: 'user', text, products: [] }, { id: `${id}_assistant`, role: 'assistant', ...reply }]);
    setInput('');
  };

  return (
    <>
      <Tooltip title="Chat with the store assistant">
        <Box
          component="button"
          type="button"
          aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
          onClick={() => setOpen(value => !value)}
          sx={{
            position: 'fixed',
            right: { xs: 16, sm: 24 },
            bottom: { xs: 16, sm: 24 },
            zIndex: theme => theme.zIndex.modal + 1,
            width: 58,
            height: 58,
            border: 0,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            color: 'common.white',
            boxShadow: 6,
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            '&:hover': { bgcolor: 'primary.dark' },
            '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.light', outlineOffset: 3 },
          }}
        >
          {open ? <CloseRoundedIcon /> : <ChatBubbleOutlineRoundedIcon />}
        </Box>
      </Tooltip>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        aria-labelledby="chat-assistant-title"
        PaperProps={{
          sx: {
            position: 'fixed',
            m: 0,
            right: { xs: 8, sm: 24 },
            bottom: { xs: 84, sm: 96 },
            width: { xs: 'calc(100% - 16px)', sm: 390 },
            maxWidth: 'none',
            height: { xs: 'min(680px, calc(100% - 108px))', sm: 'min(660px, calc(100% - 120px))' },
            maxHeight: 'none',
            borderRadius: { xs: 3, sm: 4 },
            overflow: 'hidden',
          },
        }}
      >
        <Stack sx={{ height: '100%' }}>
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ p: 2, color: 'common.white', bgcolor: 'primary.main' }}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'inherit' }}>
              <SmartToyRoundedIcon />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography id="chat-assistant-title" variant="subtitle1" sx={{ fontWeight: 700 }}>
                Store assistant
              </Typography>
              <Typography variant="caption">Project answers and product search</Typography>
            </Box>
            <IconButton aria-label="Close chat assistant" color="inherit" onClick={() => setOpen(false)}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>

          <Stack spacing={1.5} sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: '#f4f7fb' }}>
            {messages.map(message => (
              <Stack key={message.id} direction="row" justifyContent={message.role === 'user' ? 'flex-end' : 'flex-start'} sx={{ width: '100%' }}>
                <Stack spacing={1} sx={{ width: message.products.length ? '94%' : 'auto', maxWidth: '94%' }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      bgcolor: message.role === 'user' ? 'primary.main' : 'common.white',
                      color: message.role === 'user' ? 'common.white' : 'text.primary',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {message.text}
                    </Typography>
                  </Paper>
                  {message.products.map((product, index) => (
                    <ProductResult key={product._id || product.id || `${message.id}_${index}`} product={product} />
                  ))}
                </Stack>
              </Stack>
            ))}
            <div ref={conversationEndRef} />
          </Stack>

          <Box component="form" onSubmit={sendMessage} sx={{ p: 1.5, borderTop: 1, borderColor: 'divider' }}>
            <Stack direction="row" spacing={1} alignItems="flex-end">
              <TextField
                fullWidth
                size="small"
                value={input}
                onChange={event => setInput(event.target.value)}
                placeholder="Ask about the store or an item..."
                inputProps={{ 'aria-label': 'Message the store assistant', maxLength: 500 }}
              />
              <IconButton type="submit" color="primary" aria-label="Send message" disabled={!input.trim()} sx={{ width: 40, height: 40, flexShrink: 0 }}>
                <SendRoundedIcon />
              </IconButton>
            </Stack>
          </Box>
        </Stack>
      </Dialog>
    </>
  );
}

export default ChatAssistant;
