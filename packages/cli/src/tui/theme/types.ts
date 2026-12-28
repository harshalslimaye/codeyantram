type Color = string | undefined;

export type Theme = Readonly<{
  id: string;
  name: string;
  colors: Readonly<{
    background: Color;
    brand: Readonly<{
      primary: Color;
      highlight: Color;
    }>;
    text: Readonly<{
      primary: Color;
      secondary: Color;
      muted: Color;
    }>;
    input: Readonly<{
      background: Color;
      marker: Color;
      placeholder: Color;
    }>;
    status: Readonly<{
      preview: Color;
    }>;
  }>;
}>;
