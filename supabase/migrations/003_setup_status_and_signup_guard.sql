-- Status público do setup (anon pode consultar antes do login)
CREATE OR REPLACE FUNCTION public.get_setup_status()
RETURNS json
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT json_build_object(
    'rodrigo', EXISTS(SELECT 1 FROM profiles WHERE usuario = 'rodrigo'),
    'victoria', EXISTS(SELECT 1 FROM profiles WHERE usuario = 'victoria'),
    'completo', (SELECT count(*) = 2 FROM profiles WHERE usuario IN ('rodrigo', 'victoria'))
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_setup_status() TO anon, authenticated;

-- Impede criar o mesmo perfil duas vezes (substitui handle_new_user)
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
    RAISE EXCEPTION 'Escolha criar conta como Rodrigo ou Victoria';
  END IF;

  IF EXISTS (SELECT 1 FROM profiles WHERE usuario = v_usuario) THEN
    RAISE EXCEPTION 'A conta de % já foi criada', v_nome;
  END IF;

  IF (SELECT count(*) FROM profiles) >= 2 THEN
    RAISE EXCEPTION 'As duas contas do casal já existem. Use login.';
  END IF;

  INSERT INTO public.profiles (id, usuario, nome)
  VALUES (NEW.id, v_usuario, v_nome);

  RETURN NEW;
END;
$$;
