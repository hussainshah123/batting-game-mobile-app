import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PaymentMethod, RootStackParamList } from '../types';
import { useUser } from '../context/UserContext';
import { Screen } from '../components/Screen';
import { AppHeader } from '../components/AppHeader';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { Icon } from '../components/Icon';
import { KeyValue, Pill, SectionTitle } from '../components/Bits';
import {
  AmountField,
  ErrorNote,
  Field,
  MethodPicker,
} from '../components/MoneyForm';
import { colors, currency, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Deposit'>;

const QUICK = [500, 1000, 2500, 5000, 10000];

const DepositScreen: React.FC<Props> = ({ navigation }) => {
  const { balance, methods, deposit, validate } = useUser();
  const depositMethods = useMemo(() => methods.filter((m) => m.deposit), [methods]);

  const [method, setMethod] = useState<PaymentMethod | null>(depositMethods[0] ?? null);
  const [amountText, setAmountText] = useState('1000');
  const [account, setAccount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ amount: number; eta: string } | null>(null);

  const amount = parseInt(amountText || '0', 10);
  const fee = method ? Math.round((amount * method.feePct) / 100) : 0;
  const credited = Math.max(0, amount - fee);

  const submit = () => {
    const msg = validate(amount, method, account, 'deposit');
    if (msg) {
      setError(msg);
      return;
    }
    setError(null);
    deposit(credited, method!, account.trim());
    setDone({ amount: credited, eta: method!.eta });
  };

  /* ── Success state ── */
  if (done) {
    return (
      <Screen>
        <AppHeader title="Deposit" onBack={() => navigation.goBack()} />
        <View style={styles.successWrap}>
          <View style={styles.successIcon}>
            <Icon name="checkCircle" size={38} color={colors.success} />
          </View>
          <Text style={styles.successTitle}>Deposit request sent</Text>
          <Text style={styles.successSub}>
            {currency(done.amount)} coins will land in your balance
            {done.eta.toLowerCase() === 'instant'
              ? ' instantly'
              : ` in ${done.eta.toLowerCase()}`}
            .
          </Text>

          <Card style={styles.successCard}>
            <KeyValue label="Amount" value={currency(amount)} />
            {fee > 0 && (
              <KeyValue label={`Fee (${method!.feePct}%)`} value={`−${currency(fee)}`} />
            )}
            <KeyValue label="Credited to balance" value={currency(done.amount)} strong />
            <KeyValue label="Method" value={method!.name} />
            <KeyValue label="Status" value="Pending" valueColor={colors.warning} />
          </Card>

          <Text style={styles.successHint}>
            The status keeps updating live under Wallet → Recent activity.
          </Text>

          <View style={styles.successBtns}>
            <AppButton
              label="Open wallet"
              onPress={() => navigation.replace('Wallet')}
            />
            <AppButton
              label="Start playing"
              variant="secondary"
              onPress={() => navigation.replace('QuickMatch')}
            />
          </View>
        </View>
      </Screen>
    );
  }

  /* ── Form ── */
  return (
    <Screen>
      <AppHeader
        title="Deposit"
        subtitle={`Current balance ${currency(balance)}`}
        onBack={() => navigation.goBack()}
        right={<Pill label="STEP 1 OF 1" color={colors.primary} />}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <SectionTitle title="1 · How much to deposit" />
          <AmountField value={amountText} onChange={setAmountText} quick={QUICK} />

          <View style={styles.gap} />
          <SectionTitle title="2 · Payment method" />
          <MethodPicker
            methods={depositMethods}
            selected={method}
            onSelect={(m) => {
              setMethod(m);
              setAccount('');
              setError(null);
            }}
          />

          {!!method && (
            <>
              <View style={styles.gap} />
              <SectionTitle title="3 · Account details" />
              <Field
                label={method.fieldLabel}
                value={account}
                onChange={setAccount}
                placeholder={method.fieldPlaceholder}
                keyboard={method.keyboard}
              />
              {method.kind === 'card' && (
                <View style={styles.cardExtra}>
                  <View style={styles.cardExtraCol}>
                    <Field
                      label="Expiry"
                      value=""
                      onChange={() => {}}
                      placeholder="MM/YY"
                      keyboard="number-pad"
                    />
                  </View>
                  <View style={styles.cardExtraCol}>
                    <Field
                      label="CVV"
                      value=""
                      onChange={() => {}}
                      placeholder="•••"
                      keyboard="number-pad"
                    />
                  </View>
                </View>
              )}

              <View style={styles.gap} />
              <Card style={styles.summary}>
                <Text style={styles.summaryTitle}>Summary</Text>
                <KeyValue label="Deposit amount" value={currency(amount)} />
                <KeyValue
                  label={`Processing fee (${method.feePct}%)`}
                  value={fee > 0 ? `−${currency(fee)}` : 'Free'}
                  valueColor={fee > 0 ? colors.warning : colors.success}
                />
                <View style={styles.summaryDivider} />
                <KeyValue
                  label="Coins you receive"
                  value={currency(credited)}
                  valueColor={colors.success}
                  strong
                />
                <KeyValue label="New balance" value={currency(balance + credited)} />
                <KeyValue label="Arrives in" value={method.eta} />
              </Card>
            </>
          )}

          {!!error && (
            <>
              <View style={styles.gapSm} />
              <ErrorNote message={error} />
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <AppButton
            label={amount > 0 ? `Deposit ${currency(amount)}` : 'Deposit'}
            size="lg"
            onPress={submit}
          />
          <Text style={styles.footerNote}>
            Demo build — nothing is actually charged.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  gap: { height: spacing.xxl },
  gapSm: { height: spacing.lg },

  cardExtra: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  cardExtraCol: { flex: 1 },

  summary: {
    backgroundColor: colors.surfaceAlt,
  },
  summaryTitle: {
    ...font.label,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  summaryDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },

  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  footerNote: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    textAlign: 'center',
    marginTop: spacing.sm,
  },

  successWrap: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIcon: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: colors.successDim,
    borderWidth: 1.5,
    borderColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    ...font.h2,
    color: colors.text,
    marginTop: spacing.xl,
    textAlign: 'center',
  },
  successSub: {
    ...font.body,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  successCard: {
    alignSelf: 'stretch',
    marginTop: spacing.xxl,
    backgroundColor: colors.surfaceAlt,
  },
  successHint: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  successBtns: {
    alignSelf: 'stretch',
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
});

export default DepositScreen;
