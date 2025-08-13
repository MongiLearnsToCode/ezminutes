import { render, screen, fireEvent } from '@testing-library/react';
import { FileUpload } from './FileUpload';

// Mock the Button and Card components from shadcn/ui
jest.mock('@/components/ui/button', () => ({
  Button: (props: any) => {
    const { children, onClick, variant, size, type, ...rest } = props;
    return (
      <button onClick={onClick} {...rest}>
        {children}
      </button>
    );
  },
}));

jest.mock('@/components/ui/card', () => ({
  Card: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
  CardContent: (props: any) => {
    const { children, ...rest } = props;
    return <div {...rest}>{children}</div>;
  },
}));

// Mock Lucide icons
jest.mock('lucide-react', () => ({
  Upload: () => <div data-testid="upload-icon" />,
  FileText: () => <div data-testid="file-text-icon" />,
  X: () => <div data-testid="x-icon" />,
}));

// Mock the fileProcessor to control validation
jest.mock('@/lib/fileProcessor', () => ({
  processFile: jest.fn().mockImplementation((file) => {
    // If it's our test file for valid case, resolve successfully
    if (file.name === 'test.txt') {
      return Promise.resolve('test content');
    }
    // If it's our test file for invalid type, reject with specific error
    if (file.name === 'test.pdf') {
      return Promise.reject(new Error('Unsupported file type. Please upload a .txt or .docx file'));
    }
    // If it's our test file for size limit, reject with specific error
    if (file.name === 'large.txt') {
      return Promise.reject(new Error('File size exceeds 5MB limit'));
    }
    // Default case
    return Promise.resolve('test content');
  })
}));

describe('FileUpload', () => {
  const mockOnFileUpload = jest.fn();
  const mockOnFileRemove = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the file upload component correctly', () => {
    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={null}
      />
    );

    expect(screen.getByText('Drag and drop your file here')).toBeInTheDocument();
    expect(screen.getByText('Supported formats: .txt, .docx (Max 5MB)')).toBeInTheDocument();
    expect(screen.getByText('Or select a file')).toBeInTheDocument();
  });

  it('shows uploaded file when provided', () => {
    const file = {
      name: 'test.txt',
      size: 1024,
      type: 'text/plain'
    } as File;

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={file}
      />
    );

    expect(screen.getByText('test.txt')).toBeInTheDocument();
    expect(screen.getByText('1.00 KB')).toBeInTheDocument();
  });

  it('calls onFileUpload when a valid file is selected', async () => {
    const { processFile } = require('@/lib/fileProcessor');
    processFile.mockResolvedValue('test content');

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={null}
      />
    );

    const file = {
      name: 'test.txt',
      size: 1024,
      type: 'text/plain',
      text: jest.fn().mockResolvedValue('test content'),
      arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(1024))
    } as any as File;
    
    const input = screen.getByTestId('file-input');
    
    // Mock the files property
    Object.defineProperty(input, 'files', {
      value: [file],
    });

    fireEvent.change(input);

    // Wait for async validation
    await screen.findByText('test.txt');
    
    // The file should be uploaded after validation
    expect(mockOnFileUpload).toHaveBeenCalledWith(file);
  });

  it('shows error message for files with unsupported types', async () => {
    const { processFile } = require('@/lib/fileProcessor');
    processFile.mockRejectedValue(new Error('Unsupported file type. Please upload a .txt or .docx file'));

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={null}
      />
    );

    const file = {
      name: 'test.pdf',
      size: 1024,
      type: 'application/pdf',
      text: jest.fn().mockResolvedValue('test content'),
      arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(1024))
    } as any as File;
    
    const input = screen.getByTestId('file-input');
    
    Object.defineProperty(input, 'files', {
      value: [file],
    });

    fireEvent.change(input);

    // Wait for error message to appear
    expect(await screen.findByText('Unsupported file type. Please upload a .txt or .docx file')).toBeInTheDocument();
    
    // onFileUpload should not be called
    expect(mockOnFileUpload).not.toHaveBeenCalled();
  });

  it('shows error message for files that exceed size limit', async () => {
    const { processFile } = require('@/lib/fileProcessor');
    processFile.mockRejectedValue(new Error('File size exceeds 5MB limit'));

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={null}
      />
    );

    // Create a file larger than 5MB
    const largeFile = {
      name: 'large.txt',
      size: 6 * 1024 * 1024,
      type: 'text/plain',
      text: jest.fn().mockResolvedValue('test content'),
      arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(6 * 1024 * 1024))
    } as any as File;
    
    const input = screen.getByTestId('file-input');
    
    Object.defineProperty(input, 'files', {
      value: [largeFile],
    });

    fireEvent.change(input);

    // Wait for error message to appear
    expect(await screen.findByText('File size exceeds 5MB limit')).toBeInTheDocument();
    
    // onFileUpload should not be called
    expect(mockOnFileUpload).not.toHaveBeenCalled();
  });

  it('calls onFileRemove when remove button is clicked', () => {
    const file = {
      name: 'test.txt',
      size: 1024,
      type: 'text/plain'
    } as File;

    render(
      <FileUpload
        onFileUpload={mockOnFileUpload}
        onFileRemove={mockOnFileRemove}
        uploadedFile={file}
      />
    );

    const removeButton = screen.getByRole('button', { name: '' });
    fireEvent.click(removeButton);

    expect(mockOnFileRemove).toHaveBeenCalled();
  });
});