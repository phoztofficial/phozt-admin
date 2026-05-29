import React, { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const QuillEditor = ({ value, onChange, disabled = false }) => {
  const [editorValue, setEditorValue] = useState(value || '');
  const [isQuillReady, setIsQuillReady] = useState(false);

  useEffect(() => {
    console.log('✅ QuillEditor mounted');
    setIsQuillReady(true);
    setEditorValue(value || '');
  }, [value]);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link'],
      ['clean']
    ],
  };

  const formats = [
    'header',
    'bold', 'italic', 'underline',
    'list',
    'link'
  ];

  const handleChange = (newValue) => {
    console.log('📝 Quill content changed, length:', newValue?.length || 0);
    setEditorValue(newValue);
    if (onChange) {
      onChange(newValue);
    }
  };

  const characterCount = editorValue.replace(/<[^>]*>/g, '').length;
  const wordCount = editorValue.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;

  if (!isQuillReady) {
    return (
      <div style={{ 
        padding: '20px', 
        border: '2px solid #1890ff',
        backgroundColor: '#e6f7ff',
        borderRadius: '8px'
      }}>
        <h3 style={{ color: '#0050b3', marginBottom: '10px' }}>Loading Rich Text Editor...</h3>
        <p>Please wait while the editor loads.</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%' }}>
      <div style={{
        backgroundColor: '#52c41a',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '4px',
        marginBottom: '10px',
        fontSize: '14px',
        fontWeight: 'bold'
      }}>
        ✅ Rich Text Editor Loaded Successfully!
      </div>

      <div style={{ 
        border: '2px solid #d9d9d9',
        borderRadius: '4px',
        overflow: 'hidden',
        height: '400px'
      }}>
        <ReactQuill
          theme="snow"
          value={editorValue}
          onChange={handleChange}
          modules={modules}
          formats={formats}
          readOnly={disabled}
          placeholder="Start writing your content here..."
          style={{ 
            height: '350px',
            border: 'none'
          }}
        />
      </div>

      <div style={{
        marginTop: '10px',
        padding: '10px',
        backgroundColor: '#fafafa',
        border: '1px solid #f0f0f0',
        borderRadius: '4px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
          <div>
            <strong>Characters:</strong> {characterCount} | 
            <strong style={{ marginLeft: '10px' }}>Words:</strong> {wordCount}
          </div>
          <div>
            {characterCount > 5000 ? '⚠️ Long content' : '✓ Good length'}
          </div>
        </div>
        
        <div style={{ marginTop: '8px', color: '#595959' }}>
          <p><strong>Formatting Tips:</strong></p>
          <ul style={{ margin: '5px 0 0 15px', padding: 0 }}>
            <li>Use <strong>Heading 1</strong> for main title</li>
            <li>Use <strong>Heading 2</strong> for section titles</li>
            <li>Use bullet points for lists</li>
            <li>Add links where appropriate</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default QuillEditor;