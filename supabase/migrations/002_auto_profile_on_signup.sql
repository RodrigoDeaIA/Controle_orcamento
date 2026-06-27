-- Cria profile automaticamente quando um usuário é cadastrado no Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_usuario text;
  v_nome text;
BEGIN
  v_usuario := COALESCE(
    NEW.raw_app_meta_data->>'usuario',
    NEW.raw_user_meta_data->>'usuario'
  );
  v_nome := COALESCE(
    NEW.raw_app_meta_data->>'nome',
    NEW.raw_user_meta_data->>'nome',
    split_part(NEW.email, '@', 1)
  );

  IF v_usuario NOT IN ('rodrigo', 'victoria') THEN
    RAISE EXCEPTION 'usuario deve ser rodrigo ou victoria (defina em User Metadata ao criar o usuário)';
  END IF;

  INSERT INTO public.profiles (id, usuario, nome)
  VALUES (NEW.id, v_usuario, v_nome);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE POLICY "Usuario atualiza proprio profile" ON profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
